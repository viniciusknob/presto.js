(function (Presto, location) {
  "use strict";

  const { PatientModel } = Presto.models;
  const { CommonsHelper, DomHelper } = Presto.modules;
  const { $, $$ } = DomHelper;

  const _Page = (function () {
    const PATHNAME_REGEX = /prestador\/guiaexameexecucao/;

    const _sortGuidesByPatientName = () => {
        const fn = "_sortGuidesByPatientName";
        console.log(`${fn} - Enter`);
        try {
          const tbody = document.getElementById(
            "mainForm:resultadoPesquisaTable:tb",
          );
          const rows = $$("tr.rich-table-row", tbody);

          const selPatientName = "span[id$=nomePacientTooltip]";
          rows.sort((a, b) => {
            const aText = $(selPatientName, a).textContent.trim();
            const bText = $(selPatientName, b).textContent.trim();
            return aText.localeCompare(bText);
          });

          // Remove and re-append rows in sorted order
          rows.forEach((row) => tbody.appendChild(row));
        } finally {
          console.log(`${fn} - Exit`);
        }
      },
      _addSortAZButton = () => {
        const fn = "_addSortAZButton";
        console.log(`${fn} - Enter`);
        try {
          const div = document.createElement("div");
          div.id = "prestoSetup";
          div.style.float = "right";

          const anchor = document.createElement("a");
          anchor.textContent = "A→Z";
          anchor.href = "javascript:void(0)";
          anchor.onclick = _sortGuidesByPatientName;
          div.appendChild(anchor);

          const selector =
            'div[id="mainForm:panelConfigPesquisa"] div.configPesquisaItens';
          const setupBar = $(selector);

          setupBar.appendChild(div);
        } finally {
          console.log(`${fn} - Exit`);
        }
      },
      __awaitOpeningModalToExecuteProcedure = (patient) => () => {
        const fn = "__awaitOpeningModalToExecuteProcedure";
        console.log(`${fn} - Enter`);
        try {
          // aguardar abrir o Painel, então clicar em "Executar procedimento"
          return new Promise((resolve) => {
            const painelSelector = "#panelResumoGuia";
            const carteiraSelector = '[id*="listaCarteiraConvenio"]';
            const execProcSelector = "span.resumoMenuItem a";
            const execProcText = "Executar procedimento";

            const interval = setInterval(() => {
              console.log(`${fn} - setInterval - Enter`);
              try {
                const eCarteira = $(`${painelSelector} ${carteiraSelector}`);
                if (eCarteira) {
                  clearInterval(interval);
                  console.log(`${fn} - setInterval - clearInterval`);
                  patient.id = eCarteira.textContent.replace(/\D/g, "");

                  const eExecProcItems = $$(
                    `${painelSelector} ${execProcSelector}`,
                  );
                  const execProc = Array.from(eExecProcItems).find(
                    (e) => e.textContent === execProcText,
                  );
                  execProc.click();
                  resolve();
                }
              } finally {
                console.log(`${fn} - setInterval - Exit`);
              }
            }, 1000);
          });
        } finally {
          console.log(`${fn} - Exit`);
        }
      },
      __awaitLoadingSADTExecutionView = () => {
        const fn = "__awaitLoadingSADTExecutionView";
        console.log(`${fn} - Enter`);
        try {
          // aguardar carregar a tela de Execução de SADT
          return new Promise((resolve) => {
            const selector =
              'input[id="formAddUpdate:profissionalexecucaoExame"]';
            const interval = setInterval(() => {
              console.log(`${fn} - setInterval - Enter`);
              try {
                const eSpecialistInput = $(selector);
                if (eSpecialistInput) {
                  clearInterval(interval);
                  console.log(`${fn} - setInterval - clearInterval`);
                  resolve();
                }
              } finally {
                console.log(`${fn} - setInterval - Exit`);
              }
            }, 500);
          });
        } finally {
          console.log(`${fn} - Exit`);
        }
      },
      __fillProfessionalField = (patient) => () => {
        const fn = "__fillProfessionalField";
        console.log(`${fn} - Enter`);
        try {
          // preencher o campo "Profissional Executante" com o nome do profissional vinculado ao paciente
          const selector =
            'input[id="formAddUpdate:profissionalexecucaoExame"]';
          const input = $(selector);
          input.value = patient.professional;

          function dispatchEvent(el) {
            const event = new KeyboardEvent("keydown", {
              bubbles: true,
              cancelable: true,
              keyCode: 32,
              code: "Space",
              key: " ",
            });

            el.dispatchEvent(event);
          }
          dispatchEvent(input);

          // observar se este campo deixa de ser display: none para então...
          const selDivSuggestions =
            'div[id*="formAddUpdate"].rich-sb-common-container';
          const divSuggestions = $(selDivSuggestions);

          return new Promise((resolve) => {
            const interval = setInterval(() => {
              console.log(`${fn} - setInterval - Enter`);
              try {
                if (divSuggestions.style.display !== "none") {
                  clearInterval(interval);
                  console.log(`${fn} - setInterval - clearInterval`);

                  // ...selecionar o primeiro profissional
                  const selSpanSuggestion =
                    'table.rich-sb-ext-decor-3 td[class*="rich-table-cell"] span';
                  $$(selSpanSuggestion, divSuggestions)
                    .filter((x) => x.textContent == patient.professional)[0]
                    .click();

                  resolve();
                }
              } finally {
                console.log(`${fn} - setInterval - Exit`);
              }
            }, 1000);
          });
        } finally {
          console.log(`${fn} - Exit`);
        }
      },
      __awaitOpeningModalToAuthenticatePatient = () => {
        const fn = "__awaitOpeningModalToAuthenticatePatient";
        console.log(`${fn} - Enter`);
        try {
          // clicar no botão autenticar para abrir o modal e inserir a senha de autorização
          $(".button-autenticar").click();

          return new Promise((resolve) => {
            // aguardar abrir o modal e inserir a senha
            const interval0 = setInterval(() => {
              console.log(`${fn} - setInterval[0] - Enter`);
              try {
                const modal = $("#autenticarModalPanelVirtualCDiv");
                if (modal?.offsetParent) {
                  clearInterval(interval0);
                  console.log(`${fn} - setInterval[0] - clearInterval`);

                  // acessar opção 'Atendimento PRESENCIAL'
                  $$('input[type="radio"]', modal)[1].click();

                  // somente resolve quando o input de senha estiver criado/aparecendo
                  const interval1 = setInterval(() => {
                    console.log(`${fn} - setInterval[1] - Enter`);
                    try {
                      const inputPwd = $(
                        'input[id*="senhaPacienteBiometria"]',
                        modal,
                      );
                      if (inputPwd?.offsetParent) {
                        clearInterval(interval1);
                        console.log(`${fn} - setInterval[1] - clearInterval`);
                        resolve();
                      }
                    } finally {
                      console.log(`${fn} - setInterval[1] - Enter`);
                    }
                  }, 250);
                }
              } finally {
                console.log(`${fn} - setInterval[0] - Exit`);
              }
            }, 250);
          });
        } finally {
          console.log(`${fn} - Exit`);
        }
      },
      __fillAuthentication = (patient) => async () => {
        const fn = "__fillAuthentication";
        console.log(`${fn} - Enter`);
        try {
          const selector = {
            modal: "#autenticarModalPanelVirtualCDiv",
            inputPwd: 'input[id*="senhaPacienteBiometria"]',
            btnAuth: 'input[id*="autenticarPacienteModalPanelButton"]',
            btnFinish: 'a[title="Finalizar execução"]',
            dlErrorMessage:
              'dl[id*="panelMensagensAutenticarConfirmacaoUpVirtual"]',
          };

          const modal = $(selector.modal);

          const upsertItem = async () => {
            const fn0 = "upsertItem";
            console.log(`${fn}.${fn0} - Enter`);
            await PatientModel.getOrCreateDB().then((db) => {
              patient.password = $(selector.inputPwd, modal).value;
              return PatientModel.addOrUpdateItem(db, patient).then(() => {
                console.log(`${fn}.${fn0} - Exit`);
              });
            });
          };

          return new Promise(async (resolve) => {
            const triggerBtnAuth = async (e) => {
              const fn0 = "triggerBtnAuth";
              console.log(`${fn}.${fn0} - Enter`);
              try {
                let errorMessage = $(selector.dlErrorMessage, modal);
                if (errorMessage) errorMessage.remove(); // clear view

                await upsertItem(); // always save the password

                // then, check the consequences
                const interval = setInterval(() => {
                  const fn1 = "interval";
                  console.log(`${fn}.${fn0}.${fn1} - Enter`);
                  try {
                    if (!modal.offsetParent) {
                      // auth works
                      clearInterval(interval);
                      console.log(
                        `${fn}.${fn0}.${fn1} - success => clearInterval`,
                      );
                      resolve();
                    } else {
                      const errorMessage = $(selector.dlErrorMessage, modal);
                      if (errorMessage) {
                        // auth failed
                        clearInterval(interval);
                        console.log(
                          `${fn}.${fn0}.${fn1} - errorMessage => clearInterval`,
                        );
                        const authBtn = $(selector.btnAuth, modal); // auth btn is recreated by JSF framework
                        authBtn.addEventListener("click", triggerBtnAuth); // config the trigger again
                      }
                    }
                  } finally {
                    console.log(`${fn}.${fn0}.${fn1} - Exit`);
                  }
                }, 1000);
              } finally {
                console.log(`${fn}.${fn0} - Exit`);
              }
            };

            let errorMessage = $(selector.dlErrorMessage, modal);
            if (errorMessage) errorMessage.remove(); // remove existent ghost object

            const authBtn = $(selector.btnAuth, modal);
            authBtn.addEventListener("click", triggerBtnAuth);

            const patientDB = await PatientModel.getOrCreateDB()
              .then(PatientModel.getAll)
              .then((patients) => patients.find((p) => p.id === patient.id));

            if (!patientDB) {
              console.log(
                `${fn} - No patient found in DB ${JSON.stringify(patient)}`,
              );
            } else {
              $(selector.inputPwd, modal).value = patientDB.password;
              authBtn.dispatchEvent(new Event("click", { bubbles: true }));
            }
          });
        } finally {
          console.log(`${fn} - Exit`);
        }
      },
      __finishProcess = () => {
        const fn = "__finishProcess";
        console.log(`${fn} - Enter`);
        try {
          const selector = {
            modal: "#autenticarModalPanelVirtualCDiv",
            btnFinish: 'a[title="Finalizar execução"]',
          };

          const modal = $(selector.modal);

          // wait end of auth
          return new Promise((resolve) => {
            const interval = setInterval(() => {
              const fn0 = "setInterval";
              console.log(`${fn}.${fn0} - Enter`);
              try {
                if (!modal.offsetParent) {
                  clearInterval(interval);
                  console.log(`${fn}.${fn0} - clearInterval`);
                  setTimeout(() => {
                    $(selector.btnFinish).click();
                    resolve();
                  }, 250);
                }
              } finally {
                console.log(`${fn}.${fn0} - Exit`);
              }
            }, 1000);
          });
        } finally {
          console.log(`${fn} - Exit`);
        }
      },
      _patientOnClick = async (patient) => {
        const fn = "_patientOnClick";
        console.log(`${fn} - Enter`);
        try {
          const { Taskier } = CommonsHelper;

          const tasks = Taskier.mapToFunc([
            Taskier.toFunc(__awaitOpeningModalToExecuteProcedure(patient)),
            Taskier.toFunc(__awaitLoadingSADTExecutionView),
            Taskier.toFunc(__fillProfessionalField(patient)),
            Taskier.toFunc(__awaitOpeningModalToAuthenticatePatient),
            Taskier.toFunc(__fillAuthentication(patient)),
            Taskier.toFunc(__finishProcess),
          ]);
          await Taskier.exec(tasks, 1000);
        } finally {
          console.log(`${fn} - Exit`);
        }
      },
      _configureAddAutomaticAppointment = () => {
        const fn = "_configureAddAutomaticAppointment";
        console.log(`${fn} - Enter`);
        try {
          const selector = {
            patient: 'span[id$="nomePacientTooltip"]',
            closestTD: 'td[id^="mainForm:resultadoPesquisaTable"]',
            grid: 'span[id="mainForm:panelResultadoPesquisaGrid"]',
          };

          const buildPatient = (span) => {
            const table = span.closest("table");
            const professionalEl = table ? $('[title="Médico"]', table) : null;
            return {
              name: (span.textContent || "").trim(),
              professional: professionalEl
                ? professionalEl.textContent.trim()
                : "",
            };
          };

          const triggerPatientOnClick = (e) => {
            const td = e.target.closest(selector.closestTD);
            if (!td) return;

            const span = $(selector.patient, td);
            const patient = buildPatient(span);
            _patientOnClick(patient);
          };

          const gridSpan = $(selector.grid);
          if (!gridSpan._hasTriggerPatientOnClick) {
            gridSpan.addEventListener("click", triggerPatientOnClick);
            gridSpan._hasTriggerPatientOnClick = true;
          }
        } finally {
          console.log(`${fn} - Exit`);
        }
      },
      applyFeatures = () => {
        const fn = "applyFeatures";
        console.log(`${fn} - Enter`);
        try {
          if (!PATHNAME_REGEX.test(location.pathname)) return;

          setInterval(() => {
            // console.log(`${fn} - setInterval - Enter`);
            try {
              const tbody = document.getElementById(
                "mainForm:resultadoPesquisaTable:tb",
              );
              if (tbody?.textContent) {
                const ePrestoSetup = $("#prestoSetup");
                if (!ePrestoSetup) {
                  _addSortAZButton();
                  _configureAddAutomaticAppointment();
                }
              }
            } finally {
              // console.log(`${fn} - setInterval - Exit`);
            }
          }, 1000);
        } finally {
          console.log(`${fn} - Exit`);
        }
      };

    return {
      applyFeatures,
    };
  })();

  Presto.pages.ExecucaoGuiaSADTPage = _Page;
})(window.Presto, window.location);
