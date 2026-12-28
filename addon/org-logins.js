// Org Logins panel: shown in an iframe on Salesforce login pages.
import {OrgLoginsManager} from "./ui/org-logins-ui.js";

const h = React.createElement;

function closePanel() {
  // No data in the message; the content script checks it came from our origin.
  window.parent.postMessage({type: "sfoc-close-org-logins"}, "*");
}

ReactDOM.createRoot(document.getElementById("root")).render(h(OrgLoginsManager, {onClose: closePanel}));
