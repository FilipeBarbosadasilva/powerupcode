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
    const pagesInput = contactForm.querySelector('[name="pages"]');
    const deadlineSelect = contactForm.querySelector('[name="deadline"]');
    const estimateOutput = contactForm.querySelector('#estimate-total');
    const estimateBreakdown = contactForm.querySelector('#estimate-breakdown');
    const projectFromUrl = new URLSearchParams(window.location.search).get('projeto');
    const servicePrices = {
        'Landing page': { pricePerPage: 300, minimum: 300 },
        'Site institucional': { pricePerPage: 500, minimum: 3000 },
        'Loja virtual': { pricePerPage: 800, minimum: 5000 },
        'Sistema web': { pricePerPage: 900, minimum: 5000 }
    };
    const deadlineMultipliers = {
        urgent: { value: 1.5, label: 'Até 7 dias' },
        fast: { value: 1.25, label: '8 a 14 dias' },
        normal: { value: 1.1, label: '15 a 30 dias' },
        flexible: { value: 1, label: 'Mais de 30 dias' }
    };
    const addonPrices = {
        content: 300,
        seo: 450,
        api: 700,
        auth: 1200,
        payment: 1500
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

        const pages = Math.max(1, Number(pagesInput.value) || 1);
        const selectedAddons = Array.from(contactForm.querySelectorAll('[data-budget-addon]:checked'));
        const addonsTotal = selectedAddons.reduce((total, addon) => total + addonPrices[addon.dataset.budgetAddon], 0);
        const deadline = deadlineSelect.value;
        const deadlineOption = deadlineMultipliers[deadline];
        const basePagesTotal = servicePrices[service].pricePerPage * pages;
        const serviceBase = Math.max(basePagesTotal, servicePrices[service].minimum);
        const subtotal = serviceBase + addonsTotal;
        const multiplier = deadlineOption ? deadlineOption.value : 1;
        const total = Math.round(subtotal * multiplier);

        estimateOutput.textContent = currency.format(total);
        estimateBreakdown.textContent = `${pages} página(s) · ${currency.format(serviceBase)} de base + ${selectedAddons.length} exigência(s) · Prazo: ${deadlineOption ? deadlineOption.label : 'a definir'}`;

        return {
            service,
            pages,
            deadline: deadlineOption ? deadlineOption.label : 'A definir',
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
            `Quantidade de páginas: ${estimate.pages}`,
            `Prazo de entrega: ${estimate.deadline}`,
            `Exigências: ${estimate.addons.join(', ') || 'Nenhuma'}`,
            `Estimativa inicial: ${currency.format(estimate.total)}`,
            '',
            'Mensagem:',
            formData.get('message')
        ].join('\n'));

        contactForm.querySelector('.form-status').textContent = 'Abrindo seu aplicativo de email para enviar a mensagem.';
        window.location.href = `mailto:powerupcode@gmail.com?subject=${subject}&body=${body}`;
    });
}