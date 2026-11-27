const input = document.getElementById("urlInput");
const button = document.getElementById("checkBtn");
const result = document.getElementById("result");

function showResult(level, title, messages, endingText) {
  result.className = "result";
  result.innerHTML = `
    <span class="status ${level}">${level === "good" ? "FORMAT CHECK PASSED" : level === "warn" ? "NEEDS ATTENTION" : "FORMAT ERROR"}</span>
    <h3>${title}</h3>
    <ul>${messages.map(message => `<li>${message}</li>`).join("")}</ul>
    ${endingText ? `<p><b>Website ending:</b> ${endingText}</p>` : ""}
    <p><b>Safety reminder:</b> A correct-looking URL can still lead to a harmful website. This checker does not scan website content, certificates or reputation.</p>`;
}

function checkURL() {
  const raw = input.value.trim();
  if (!raw) {
    showResult("warn", "Please enter a link first.", ["Paste a website address in the box above."]);
    return;
  }

  const notes = [];
  let level = "good";
  const flag = (type, message) => {
    notes.push(message);
    if (type === "bad") level = "bad";
    else if (type === "warn" && level !== "bad") level = "warn";
  };

  // Check scheme separately so common typing mistakes can be explained.
  if (!raw.startsWith("https://")) {
    if (/^https?:\/\//i.test(raw) || /^h(t(t(p(s)?)?)?)?:\/\//i.test(raw)) {
      flag("warn", "The link does not begin with the exact required text https://. Check the spelling and use HTTPS.");
    } else {
      flag("bad", "The required https:// scheme is missing or the address starts in an unexpected format.");
    }
  } else {
    notes.push("The address begins with the required https:// text.");
  }

  if (raw.startsWith("https://") && !raw.startsWith("https://www.")) {
    flag("warn", "The exact www. prefix is missing. This classroom project expects www. (not ww. or w.).");
  } else if (raw.startsWith("https://www.")) {
    notes.push("The exact www. prefix is present.");
  }

  if (/^https:\/\/[^/]*\/?/.test(raw)) {
    const afterScheme = raw.slice(8);
    const hostname = afterScheme.split(/[/?#]/)[0];
    if (!hostname.includes(".")) flag("bad", "The hostname needs at least two dots, for example www.example.com.");
    else if ((hostname.match(/\./g) || []).length < 2) flag("bad", "The hostname has fewer than two dots. Expected a format such as www.example.com.");
    else notes.push("The hostname contains at least two dots.");
    if (hostname.startsWith("ww.") || hostname.startsWith("w.")) flag("warn", "The prefix looks like a typo. Use www. exactly.");
    if (hostname.includes("..") || hostname.endsWith(".")) flag("bad", "The hostname contains misplaced dots.");
    if (hostname && !/^[a-zA-Z0-9.-]+$/.test(hostname)) flag("bad", "The hostname contains characters that are not expected in this simple checker.");
    if (hostname && !hostname.startsWith("www.")) flag("warn", "The hostname does not start with www.");
  } else if (raw.startsWith("https://")) {
    flag("bad", "The address after https:// does not look like a valid hostname.");
  }

  let endingText = "";
  try {
    const candidate = raw.startsWith("https://") ? raw : "https://" + raw.replace(/^\/+/, "");
    const host = new URL(candidate).hostname.toLowerCase();
    const tld = host.split(".").pop();
    const meanings = {
      com: ".com is commonly associated with commercial websites and businesses.",
      org: ".org is commonly used by organisations and non-profit groups.",
      in: ".in is India's country-code domain ending; it does not mean internet.",
      gov: ".gov is associated with government websites. Government domain rules depend on the country."
    };
    endingText = meanings[tld] || `.${tld} is the website's domain ending. Its meaning depends on the domain registry and country.`;
  } catch (error) {
    endingText = "The ending could not be identified because the address could not be read.";
  }

  if (notes.length === 0) notes.push("No format issue was detected by the checks in this project.");
  const title = level === "good" ? "The URL format looks right." : level === "warn" ? "The link needs a second look." : "The URL format has an error.";
  showResult(level, title, notes, endingText);
}

button.addEventListener("click", checkURL);
input.addEventListener("keydown", event => {
  if (event.key === "Enter") checkURL();
});
