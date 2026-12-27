const menuToggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#site-menu');

if (menuToggle && menu) {
    document.documentElement.classList.add('menu-ready');

    const setMenuOpen = (isOpen) => {
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
        menu.classList.toggle('is-open', isOpen);
    };

    menuToggle.addEventListener('click', () => {
        setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    menu.addEventListener('click', (event) => {
        if (event.target instanceof Element && event.target.closest('a')) {
            setMenuOpen(false);
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
            setMenuOpen(false);
            menuToggle.focus();
        }
    });

    window.matchMedia('(min-width: 601px)').addEventListener('change', (event) => {
        if (event.matches) {
            setMenuOpen(false);
        }
    });
}

const contactForm = document.querySelector('#contact-form');

if (contactForm) {
    const projectSelect = contactForm.querySelector('[name="project"]');
    const serviceSelect = contactForm.querySelector('[name="service"]');
    const extraPagesInput = contactForm.querySelector('[name="extra_pages"]');
    const estimateOutput = contactForm.querySelector('#estimate-total');
    const estimateBreakdown = contactForm.querySelector('#estimate-breakdown');
    const projectFromUrl = new URLSearchParams(window.location.search).get('projeto');
    const servicePrices = {
        'Landing page': 1200,
        'Site institucional': 2400,
        'Loja virtual': 4500,
        'Sistema web': 6000
    };
    const extraPagePrice = 180;
    const addonPrices = {
        content: 350,
        seo: 450,
        api: 700
    };
    const currency = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        maximumFractionDigits: 0
    });

    if (projectFromUrl && projectSelect) {
        projectSelect.value = projectFromUrl;
    }

    const calculateEstimate = () => {
        const service = serviceSelect.value;

        if (!service) {
            estimateOutput.textContent = '—';
            estimateBreakdown.textContent = 'Selecione um serviço para calcular.';
            return null;
        }

        const extraPages = Number(extraPagesInput.value) || 0;
        const selectedAddons = Array.from(contactForm.querySelectorAll('[data-budget-addon]:checked'));
        const addonsTotal = selectedAddons.reduce((total, addon) => total + addonPrices[addon.dataset.budgetAddon], 0);
        const total = servicePrices[service] + (extraPages * extraPagePrice) + addonsTotal;

        estimateOutput.textContent = currency.format(total);
        estimateBreakdown.textContent = `${service} + ${extraPages} página(s) extra(s) + ${selectedAddons.length} adicional(is)`;

        return {
            service,
            extraPages,
            addons: selectedAddons.map((addon) => addon.value),
            total
        };
    };

    contactForm.addEventListener('input', calculateEstimate);
    contactForm.addEventListener('change', calculateEstimate);
    calculateEstimate();

    contactForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const formData = new FormData(contactForm);
        const project = formData.get('project') || 'Novo contato';
        const estimate = calculateEstimate();
        const subject = encodeURIComponent(`PowerUpCode | Orçamento - ${project}`);
        const body = encodeURIComponent([
            `Nome: ${formData.get('name')}`,
            `Email: ${formData.get('email')}`,
            `Projeto: ${project}`,
            `Serviço: ${estimate.service}`,
            `Páginas extras: ${estimate.extraPages}`,
            `Adicionais: ${estimate.addons.join(', ') || 'Nenhum'}`,
            `Estimativa inicial: ${currency.format(estimate.total)}`,
            '',
            'Mensagem:',
            formData.get('message')
        ].join('\n'));

        contactForm.querySelector('.form-status').textContent = 'Abrindo seu aplicativo de email para enviar a mensagem.';
        window.location.href = `mailto:powerupcode@gmail.com?subject=${subject}&body=${body}`;
    });
}