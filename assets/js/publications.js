document.addEventListener("DOMContentLoaded", function () {
  var bibLinks = document.querySelectorAll(".pub-bibtex");

  if (bibLinks.length && typeof HTMLDialogElement !== "undefined") {
    var dialog = document.createElement("dialog");
    dialog.className = "pub-citation";
    dialog.setAttribute("aria-labelledby", "pub-citation-heading");
    dialog.innerHTML = '<div class="pub-citation__header"><h2 id="pub-citation-heading">BibTex</h2><button type="button" class="pub-citation__close" aria-label="Close citation">×</button></div><p class="pub-citation__title"></p><pre tabindex="0"></pre><div class="pub-citation__actions"><button type="button" class="pub-citation__copy">Copy</button><a download>Download .bib</a><span role="status"></span></div>';
    document.body.appendChild(dialog);

    var citationTitle = dialog.querySelector(".pub-citation__title");
    var citationText = dialog.querySelector("pre");
    var copyButton = dialog.querySelector(".pub-citation__copy");
    var downloadLink = dialog.querySelector("a");
    var status = dialog.querySelector('[role="status"]');
    var requestId = 0;

    dialog.querySelector(".pub-citation__close").addEventListener("click", function () {
      dialog.close();
    });

    dialog.addEventListener("click", function (event) {
      var bounds = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) {
        dialog.close();
      }
    });

    bibLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        var currentRequest = ++requestId;
        citationTitle.textContent = link.closest(".pub-card").querySelector(".pub-card__title").textContent;
        citationText.textContent = "Loading citation…";
        copyButton.disabled = true;
        status.textContent = "";
        downloadLink.href = link.href;
        downloadLink.download = link.download;
        dialog.showModal();

        fetch(link.href).then(function (response) {
          if (!response.ok) throw new Error("Citation unavailable");
          return response.text();
        }).then(function (text) {
          if (currentRequest !== requestId) return;
          citationText.textContent = text;
          copyButton.disabled = false;
        }).catch(function () {
          if (currentRequest !== requestId) return;
          citationText.textContent = "Unable to load this citation. Please try the download link.";
        });
      });
    });

    copyButton.addEventListener("click", async function () {
      try {
        await navigator.clipboard.writeText(citationText.textContent);
        status.textContent = "Copied!";
      } catch (error) {
        var range = document.createRange();
        range.selectNodeContents(citationText);
        var selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = "Press Ctrl+C or ⌘C to copy the selected citation.";
      }
    });
  }

  var input = document.getElementById("pub-search-input");
  var list = document.getElementById("pub-list");
  var emptyState = document.getElementById("pub-empty");
  var count = document.getElementById("pub-count");

  if (!input || !list || !emptyState) return;

  var cards = Array.prototype.slice.call(list.querySelectorAll(".pub-card"));

  function normalize(text) {
    return text.toLowerCase().replace(/\s+/g, " ").trim();
  }

  function filterPublications() {
    var query = normalize(input.value);
    var visibleCount = 0;

    cards.forEach(function (card) {
      var matches = !query || normalize(card.textContent).indexOf(query) !== -1;
      card.hidden = !matches;

      if (matches) {
        visibleCount += 1;
      }
    });

    emptyState.hidden = visibleCount !== 0;

    if (count) {
      count.textContent = visibleCount + (visibleCount === 1 ? " entry" : " entries");
    }
  }

  input.addEventListener("input", filterPublications);
  filterPublications();
});
