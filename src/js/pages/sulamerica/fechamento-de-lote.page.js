(function (Presto, location) {
  "use strict";

  const { CommonsHelper, DomHelper, SulAmericaHelper } = Presto.modules;
  const { $ } = DomHelper;
  const dbVersion = 2;

  const _Page = (function () {
    const PATHNAME_REGEX = /fechamento-de-lote/;

    const applyFeatures = () => {
      if (!PATHNAME_REGEX.test(location.pathname)) return;

      SulAmericaHelper.createMonthYearFilter({
        dateBeginFieldSelector: 'input[name="data-inicial"]',
        dateEndFieldSelector: 'input[name="data-final"]',
        insertAt: 1,
      });
      CommonsHelper.selectOption("#cod-tipo-guia", "^SADT$");
    };

    return {
      applyFeatures,
    };
  })();

  Presto.pages.FechamentoDeLotePage = _Page;
})(Presto, location);
