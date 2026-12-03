(function (Presto, location) {
  "use strict";

  const { DomHelper } = Presto.modules;
  const { $ } = DomHelper;

  const _Page = (function () {
    const PATHNAME_REGEX = /transferencia-de-arquivo\/documentacao-obrigatoria/;
    const INPUT_SELECTOR = 'input[name="num-doc-prestador"]';
    const SELECT_SELECTOR = 'select[name="tipo-documento"]';
    const DOCUMENT_TYPE = "COMPROVANTE_DE_COMPARECIMENTO";
    const SUBMIT_BUTTON_SELECTOR = ".btn-secondary.btn-ver-detalhes";

    let monitorInterval = null;
    let submitButtonsObserver = null;
    const observedSubmitButtons = new WeakSet();

    const stopMonitoring = () => {
      clearInterval(monitorInterval);
      monitorInterval = null;
    };

    const fillFields = (timestamp) => {
      const input = $(INPUT_SELECTOR);
      const select = $(SELECT_SELECTOR);
      if (
        !input ||
        !select ||
        !input.getClientRects().length ||
        !select.getClientRects().length
      ) {
        return false;
      }

      if (input.value !== timestamp) {
        input.value = timestamp;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }

      if (select.value !== DOCUMENT_TYPE) {
        select.value = DOCUMENT_TYPE;
        if (select.value !== DOCUMENT_TYPE) return false;
        select.dispatchEvent(new Event("input", { bubbles: true }));
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }

      return input.value === timestamp && select.value === DOCUMENT_TYPE;
    };

    const startMonitoring = () => {
      stopMonitoring();
      const timestamp = Date.now().toString();
      console.log("[DocumentacaoObrigatoria] Field monitoring started");

      monitorInterval = setInterval(() => {
        if (fillFields(timestamp)) {
          console.log(
            `[DocumentacaoObrigatoria] Field monitoring completed: timestamp=${timestamp}, documentType=${DOCUMENT_TYPE}`,
          );
          stopMonitoring();
        }
      }, 300);
    };

    const addSubmitButtonListener = () => {
      document.querySelectorAll(SUBMIT_BUTTON_SELECTOR).forEach((button) => {
        if (observedSubmitButtons.has(button)) return;
        observedSubmitButtons.add(button);
        button.addEventListener("click", startMonitoring);
      });
    };

    const waitForSubmitButtons = () => {
      if (submitButtonsObserver || !document.body) return;

      addSubmitButtonListener();
      submitButtonsObserver = new MutationObserver(addSubmitButtonListener);
      submitButtonsObserver.observe(document.body, {
        childList: true,
        subtree: true,
      });
    };

    const applyFeatures = () => {
      if (!PATHNAME_REGEX.test(location.pathname)) return;
      waitForSubmitButtons();
    };

    return {
      applyFeatures,
    };
  })();

  Presto.pages.DocumentacaoObrigatoriaPage = _Page;
})(Presto, location);
