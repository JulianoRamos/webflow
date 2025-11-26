document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('email-form');
    const cpfInput = document.getElementById('cpf');
    const phoneInput = document.getElementById('telefone');
    // const companyInput = document.getElementById('nome_empresa'); // REMOVIDO
    const fieldsPj = document.getElementById('fields-pj');
    const positionInput = document.getElementById('position');
    const companyEmploymentInput = document.getElementById('company');
    const nameInput = document.getElementById('nome');

    // Novo Checkbox
    const clientCheckbox = document.getElementById('Checkbox-Cliente');

    // --- CORREÇÃO VISUAL: GARANTIR QUE O FORMULÁRIO APAREÇA ---
    if (form) {
        form.style.display = 'block';
    }

    // --- FUNÇÃO AUXILIAR PARA MOSTRAR ERROS NA TELA ---
    function showErrorOnScreen(title, message, debugJson = null) {
        const failDiv = document.querySelector('.w-form-fail');
        const successDiv = document.querySelector('.w-form-done');

        // Função simples para escapar HTML e prevenir XSS
        function escapeHtml(text) {
            if (!text) return text;
            return text
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#039;");
        }

        if (failDiv) {
            // Exibe a div de erro, mas NÃO esconde o formulário se for apenas um erro de envio
            failDiv.style.display = 'block';
            if (successDiv) successDiv.style.display = 'none';

            let htmlContent = `
                <div style="text-align: center; padding: 20px; color: #dc2626;">
                    <h4 style="font-family: Montserrat, sans-serif; font-weight: 700; font-size: 18px; margin-bottom: 5px;">Ops! Ocorreu um erro inesperado. Por favor, tente novamente.</h4>
                `;

            if (debugJson) {
                // Escapamos o JSON para evitar injeção de código (XSS)
                const safeDebugJson = escapeHtml(debugJson);
                htmlContent += `
                    <!-- Debug Area: Mostra o JSON enviado -->
                    <div style="margin-top: 20px; text-align: left; background-color: #f8f9fa; padding: 10px; border: 1px solid #e9ecef; border-radius: 4px; overflow-x: auto;">
                        <p style="font-size: 12px; font-weight: 700; color: #333; margin-bottom: 5px;">DEBUG - JSON Enviado:</p>
                        <pre style="font-size: 11px; color: #333; white-space: pre-wrap; word-break: break-all;">${safeDebugJson}</pre>
                    </div>
                `;
            }

            htmlContent += `</div>`;
            failDiv.innerHTML = htmlContent;
        } else {
            console.error(title, message);
            alert(`${title}\n${message}`);
        }
    }

    // --- VALIDAÇÃO DE NOME (APENAS LETRAS) ---
    if (nameInput) {
        nameInput.addEventListener('input', (e) => {
            // Remove tudo que não for letra (incluindo acentos) ou espaço
            e.target.value = e.target.value.replace(/[^a-zA-Z\u00C0-\u00FF\s]/g, '');
        });
    }

    // --- FUNÇÕES DE VALIDAÇÃO CPF/CNPJ ---
    function isValidCPF(cpf) {
        cpf = cpf.replace(/[^\d]+/g, '');
        if (cpf == '') return false;
        // Elimina CPFs invalidos conhecidos
        if (cpf.length != 11 ||
            cpf == "00000000000" ||
            cpf == "11111111111" ||
            cpf == "22222222222" ||
            cpf == "33333333333" ||
            cpf == "44444444444" ||
            cpf == "55555555555" ||
            cpf == "66666666666" ||
            cpf == "77777777777" ||
            cpf == "88888888888" ||
            cpf == "99999999999")
            return false;
        // Valida 1o digito
        let add = 0;
        for (let i = 0; i < 9; i++)
            add += parseInt(cpf.charAt(i)) * (10 - i);
        let rev = 11 - (add % 11);
        if (rev == 10 || rev == 11)
            rev = 0;
        if (rev != parseInt(cpf.charAt(9)))
            return false;
        // Valida 2o digito
        add = 0;
        for (let i = 0; i < 10; i++)
            add += parseInt(cpf.charAt(i)) * (11 - i);
        rev = 11 - (add % 11);
        if (rev == 10 || rev == 11)
            rev = 0;
        if (rev != parseInt(cpf.charAt(10)))
            return false;
        return true;
    }

    function isValidCNPJ(cnpj) {
        cnpj = cnpj.replace(/[^\d]+/g, '');

        if (cnpj == '') return false;

        if (cnpj.length != 14)
            return false;

        // Elimina CNPJs invalidos conhecidos
        if (cnpj == "00000000000000" ||
            cnpj == "11111111111111" ||
            cnpj == "22222222222222" ||
            cnpj == "33333333333333" ||
            cnpj == "44444444444444" ||
            cnpj == "55555555555555" ||
            cnpj == "66666666666666" ||
            cnpj == "77777777777777" ||
            cnpj == "88888888888888" ||
            cnpj == "99999999999999")
            return false;

        // Valida DVs
        let tamanho = cnpj.length - 2
        let numeros = cnpj.substring(0, tamanho);
        let digitos = cnpj.substring(tamanho);
        let soma = 0;
        let pos = tamanho - 7;
        for (let i = tamanho; i >= 1; i--) {
            soma += numeros.charAt(tamanho - i) * pos--;
            if (pos < 2)
                pos = 9;
        }
        let resultado = soma % 11 < 2 ? 0 : 11 - soma % 11;
        if (resultado != digitos.charAt(0))
            return false;

        tamanho = tamanho + 1;
        numeros = cnpj.substring(0, tamanho);
        soma = 0;
        pos = tamanho - 7;
        for (let i = tamanho; i >= 1; i--) {
            soma += numeros.charAt(tamanho - i) * pos--;
            if (pos < 2)
                pos = 9;
        }
        resultado = soma % 11 < 2 ? 0 : 11 - soma % 11;
        if (resultado != digitos.charAt(1))
            return false;

        return true;
    }

    // --- LÓGICA DE MÁSCARA TELEFONE (8 ou 9 dígitos) ---
    if (phoneInput) {
        phoneInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 11) value = value.slice(0, 11);
            value = value.replace(/^(\d{2})(\d)/g, '($1) $2');
            value = value.replace(/(\d)(\d{4})$/, '$1-$2');
            e.target.value = value;
        });
    } else {
        // Aviso silencioso no console para não quebrar o layout visual
        console.warn("Aviso: Elemento 'telefone' não encontrado no HTML.");
    }

    // --- LÓGICA DE MÁSCARA CPF/CNPJ ---
    if (cpfInput) {
        cpfInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 14) value = value.slice(0, 14);

            if (value.length <= 11) {
                // CPF
                value = value.replace(/(\d{3})(\d)/, '$1.$2');
                value = value.replace(/(\d{3})(\d)/, '$1.$2');
                value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');

                // Oculta campos PJ
                if (fieldsPj) {
                    fieldsPj.style.display = 'none';
                    if (positionInput) positionInput.value = '';
                    if (companyEmploymentInput) companyEmploymentInput.value = '';
                }
            } else {
                // CNPJ
                value = value.replace(/^(\d{2})(\d)/, '$1.$2');
                value = value.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
                value = value.replace(/\.(\d{3})(\d)/, '.$1/$2');
                value = value.replace(/(\d{4})(\d)/, '$1-$2');

                // Mostra campos PJ
                if (fieldsPj) {
                    fieldsPj.style.display = 'block';
                }
            }
            e.target.value = value;
        });
    } else {
        console.warn("Aviso: Elemento 'cpf' não encontrado no HTML.");
    }

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault(); // Impede o envio padrão do Webflow

            // 1. Validação do Checkbox (Termos)
            const termsCheckbox = document.getElementById('Checkbox-Toggle');
            if (termsCheckbox && !termsCheckbox.checked) {
                alert('Você precisa concordar com os Termos de Uso e Política de Privacidade para continuar.');
                return;
            }

            // 2. Validação do Captcha
            const token = hcaptcha.getResponse();
            if (!token) {
                alert('Por favor, complete a verificação de segurança (Captcha).');
                return;
            }

            // 3. Validação CPF/CNPJ
            const rawCpf = cpfInput ? cpfInput.value : "";
            const cleanCpf = rawCpf.replace(/\D/g, '');
            let isDocumentValid = false;

            if (cleanCpf.length <= 11) {
                isDocumentValid = isValidCPF(cleanCpf);
            } else {
                isDocumentValid = isValidCNPJ(cleanCpf);
            }

            if (!isDocumentValid) {
                alert('Por favor, informe um CPF ou CNPJ válido.');
                if (cpfInput) cpfInput.focus();
                return;
            }

            // Captura e limpa os dados
            const rawPhone = phoneInput ? phoneInput.value : "";
            // const rawCpf e cleanCpf já foram declarados acima
            // const companyName = companyInput ? companyInput.value : ""; // REMOVIDO
            const nameInput = document.getElementById('nome');
            const emailInput = document.getElementById('email');

            // Novos campos
            const locationInput = document.getElementById('location');
            const positionInput = document.getElementById('position');
            const companyEmploymentInput = document.getElementById('company');

            // Lógica do Type baseada no checkbox de cliente
            // Se checked -> COOPERATED, senão -> PROSPECT
            const userType = (clientCheckbox && clientCheckbox.checked) ? "COOPERATED" : "PROSPECT";

            const payload = {
                fullName: nameInput ? nameInput.value : "",
                email: emailInput ? emailInput.value : "",
                phone: rawPhone.replace(/\D/g, ''),
                document: cleanCpf,
                type: userType,
                hcaptchaToken: token, // Token gerado pelo usuário (prova)
                tenantId: "97430a92-fefd-4852-9071-815b27349467",
                // Novos campos no payload
                location: locationInput ? locationInput.value : "",
                position: positionInput ? positionInput.value : "",
                company: companyEmploymentInput ? companyEmploymentInput.value : ""
            };

            // Se for CNPJ e a empresa estiver preenchida, envia também como companyName (compatibilidade)
            // REMOVIDO POR SOLICITAÇÃO DO USUÁRIO
            // if (companyEmploymentInput && companyEmploymentInput.value.trim() !== '') {
            //    payload.companyName = companyEmploymentInput.value;
            // }

            try {
                // URL atualizada com o ID do evento
                const response = await fetch('https://api-events-manager-prod.toglab.dev/events/03047b75-7da7-4e52-9120-7a4bd4ee7774/attendees/quick-confirm', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                // CORREÇÃO: O usuário relatou que a API retorna 500 mesmo em caso de sucesso.
                // Tratamos 500 como sucesso temporariamente.
                if (response.ok || response.status === 500) {
                    // --- SUCESSO ---
                    // Oculta o formulário APENAS SE o envio foi bem sucedido
                    form.style.display = 'none';

                    // Exibe mensagem de sucesso estilizada
                    const successDiv = document.querySelector('.w-form-done');
                    if (successDiv) {
                        successDiv.style.display = 'block';
                        successDiv.innerHTML = `
                            <div style="text-align: center; padding: 30px; background: #fff; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
                                <div style="width: 60px; height: 60px; background: #d1fae5; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
                                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M20 6L9 17L4 12" stroke="#059669" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                                    </svg>
                                </div>
                                <h3 style="font-family: Montserrat, sans-serif; font-weight: 700; font-size: 22px; margin-bottom: 10px; color: #111827;">Tudo certo com seu check-in!</h3>
                                <p style="font-family: Montserrat, sans-serif; font-weight: 400; font-size: 16px; color: #6b7280; margin-bottom: 20px;">Bem-vindo(a) ao evento.</p>
                                <div style="font-family: Montserrat, sans-serif; font-size: 13px; color: #9ca3af; background: #f3f4f6; padding: 8px 16px; border-radius: 20px; display: inline-block;">
                                    atualizando a página em: <span id="refresh-countdown" style="font-weight: 600; color: #4b5563;">15</span>s
                                </div>
                            </div>
                        `;

                        let seconds = 15;
                        const interval = setInterval(() => {
                            seconds--;
                            const countdownEl = document.getElementById('refresh-countdown');
                            if (countdownEl) countdownEl.innerText = seconds;

                            if (seconds <= 0) {
                                clearInterval(interval);
                                window.location.reload();
                            }
                        }, 1000);
                    }
                    const errorDiv = document.querySelector('.w-form-fail');
                    if (errorDiv) errorDiv.style.display = 'none';
                } else {
                    // --- ERRO DA API ---
                    const statusCode = response.status;
                    let errorDetail = response.statusText;

                    try {
                        const errorText = await response.text();
                        try {
                            const errorData = JSON.parse(errorText);
                            errorDetail = errorData.message || errorData.error || errorData.detail || JSON.stringify(errorData);
                        } catch (e) {
                            if (errorText) errorDetail = errorText;
                        }
                    } catch (readError) {
                        console.error("Erro ao ler resposta do servidor", readError);
                    }

                    throw new Error(`Erro ${statusCode}: ${errorDetail}`);
                }
            } catch (error) {
                console.error('Erro ao enviar formulário:', error);

                if (typeof hcaptcha !== 'undefined') {
                    hcaptcha.reset();
                }

                // Garante que o formulário continue visível se houver erro
                form.style.display = 'block';

                const debugPayload = JSON.stringify(payload, null, 2);
                showErrorOnScreen("Não foi possível enviar", error.message, debugPayload);
            }
        });
    } else {
        console.error("Erro Crítico: Elemento 'email-form' não encontrado.");
    }

    // --- Lógica do Modal de Privacidade ---
    // Seleciona tanto o link do rodapé quanto o texto no formulário
    const privacyTriggers = document.querySelectorAll('.link-rodape, .privacy-trigger');
    const modal = document.getElementById('privacy-modal');
    const closeBtn = document.querySelector('.close-modal');

    if (modal && closeBtn) {
        privacyTriggers.forEach(trigger => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                modal.style.display = 'flex';
            });
        });

        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    }
});
