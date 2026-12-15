// A small note on the YouTube Music page, next to our pop-out button, used
// when the mini-player can't open (replaces alert()). It stays until clicked,
// or until hidePageNote() is called. Plain content script, shares scope.

/* exported showPageNote, hidePageNote */

const PAGE_NOTE_ID = "ytmusic-mini-player-note";

// Shows `message` near `anchor` (an element, or null for the bottom-right
// corner). Replaces any note already shown. Returns the note element.
function showPageNote(message, anchor) {
  hidePageNote();
  const note = document.createElement("div");
  note.id = PAGE_NOTE_ID;
  note.setAttribute("role", "alert");
  note.title = "Click to close";

  const text = document.createElement("span");
  text.textContent = message;
  const close = document.createElement("span");
  close.textContent = "×";
  close.setAttribute("aria-hidden", "true");
  note.append(text, close);

  // Styled through element.style (CSSOM), which page security policy doesn't block.
  Object.assign(note.style, {
    position: "fixed",
    zIndex: "10000",
    maxWidth: "320px",
    display: "flex",
    gap: "12px",
    alignItems: "flex-start",
    padding: "10px 12px",
    background: "#212121",
    color: "#fff",
    border: "1px solid #c00",
    borderRadius: "8px",
    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.5)",
    font: "14px/1.4 Roboto, Arial, sans-serif",
    cursor: "pointer",
  });
  close.style.fontSize = "18px";
  close.style.lineHeight = "1";

  // Just above the anchor, right edges lined up; else above the player bar.
  const rect = anchor?.getBoundingClientRect?.();
  if (rect && (rect.width || rect.height)) {
    note.style.bottom = `${Math.max(8, window.innerHeight - rect.top + 8)}px`;
    note.style.right = `${Math.max(8, window.innerWidth - rect.right)}px`;
  } else {
    note.style.bottom = "90px";
    note.style.right = "16px";
  }

  // Like our button, keep clicks from reaching the player bar underneath.
  for (const type of ["mousedown", "mouseup", "pointerdown", "pointerup"]) {
    note.addEventListener(type, (event) => event.stopPropagation());
  }
  note.addEventListener("click", (event) => {
    event.stopPropagation();
    note.remove();
  });
  document.body.append(note);
  return note;
}

function hidePageNote() {
  document.getElementById(PAGE_NOTE_ID)?.remove();
}
