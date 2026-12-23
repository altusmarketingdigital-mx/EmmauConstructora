/* Main JavaScript */

document.addEventListener('DOMContentLoaded', () => {
    console.log('EMMAU Script Loaded');

    /* --- Initialize AOS (Animate On Scroll) --- */
    if (typeof AOS !== 'undefined') {
        AOS.init({
            once: true, // Whether animation should happen only once - while scrolling down
            offset: 100, // Offset (in px) from the original trigger point
            duration: 800, // Values from 0 to 3000, with step 50ms
            easing: 'ease-out-cubic',
        });
    }

    /* --- Swiper Slider Init --- */
    if (typeof Swiper !== 'undefined') {
        const swiper = new Swiper('.projects-slider', {
            loop: true,
            slidesPerView: 1,
            spaceBetween: 30,
            autoplay: {
                delay: 4000,
                disableOnInteraction: false,
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
            navigation: {
                nextEl: '.swiper-button-next',
                prevEl: '.swiper-button-prev',
            },
            breakpoints: {
                640: {
                    slidesPerView: 1,
                },
                768: {
                    slidesPerView: 2,
                },
                1024: {
                    slidesPerView: 3,
                },
            },
        });
    }

    /* --- Mobile Menu Toggle --- */
    const navMenu = document.getElementById('nav-menu');
    const navToggle = document.getElementById('nav-toggle');
    const navClose = document.getElementById('nav-close');
    const navLinks = document.querySelectorAll('.nav-link');

    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.add('show-menu');
        });
    }

    if (navClose) {
        navClose.addEventListener('click', () => {
            navMenu.classList.remove('show-menu');
        });
    }

    // Close menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('show-menu');
        });
    });

    /* --- Header Scroll Effect (Transparent to Solid) --- */
    const header = document.getElementById('header');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    /* --- Number Counter Animation (Reuse Logic) --- */
    const metricsSection = document.querySelector('.metrics-strip');
    const counters = document.querySelectorAll('.metric-num');
    let hasAnimated = false;

    if (metricsSection && counters.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !hasAnimated) {
                    counters.forEach(counter => {
                        const targetText = counter.innerText;
                        const target = parseInt(targetText.replace(/\D/g, '')); // Strip non-digits
                        if (isNaN(target)) return;

                        const duration = 2000;
                        const increment = target / (duration / 20);

                        let current = 0;
                        const updateCounter = () => {
                            current += increment;
                            if (current < target) {
                                counter.innerText = Math.ceil(current) + (targetText.includes('+') ? '+' : '') + (targetText.includes('%') ? '%' : '');
                                setTimeout(updateCounter, 20);
                            } else {
                                counter.innerText = targetText;
                            }
                        };
                        updateCounter();
                    });
                    hasAnimated = true;
                }
            });
        }, { threshold: 0.5 });

        observer.observe(metricsSection);
    }

    /* --- Portfolio Filtering Logic --- */
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectItems = document.querySelectorAll('.showcase-item');

    if (filterBtns.length > 0 && projectItems.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from all
                filterBtns.forEach(b => b.classList.remove('active'));
                // Add active to current
                btn.classList.add('active');

                const filterValue = btn.textContent.trim();

                projectItems.forEach(item => {
                    const category = item.querySelector('.cat').textContent.trim();

                    if (filterValue === 'Todo') {
                        item.style.display = item.classList.contains('featured') ? 'block' : 'none';
                    } else if (category === filterValue) {
                        item.style.display = 'block';
                    } else {
                        item.style.display = 'none';
                    }

                    if (item.style.display === 'block') {
                        // Re-trigger AOS slightly to animate appearance if needed
                        item.classList.remove('aos-animate');
                        setTimeout(() => item.classList.add('aos-animate'), 50);
                    }
                });

                // Refresh AOS layout if items shift
                setTimeout(() => AOS.refresh(), 100);
            });
        });

        // Trigger click on active button to set initial state
        const activeBtn = document.querySelector('.filter-btn.active');
        if (activeBtn) {
            activeBtn.click();
        }
    }
    /* --- Contact Form Handling --- */
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerText;
            
            // Get values
            const name = contactForm.querySelector('[name="name"]').value;
            const phone = contactForm.querySelector('[name="phone"]').value;
            const email = contactForm.querySelector('[name="email"]').value;
            const message = contactForm.querySelector('[name="message"]').value;

            if (!name || !email || !message) {
                alert('Por favor complete los campos obligatorios.');
                return;
            }

            // Show loading state
            submitBtn.disabled = true;
            submitBtn.innerText = 'Enviando...';

            try {
                const response = await fetch('send_contact.php', {
                    method: 'POST',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name: name,
                        phone: phone,
                        email: email,
                        message: message
                    })
                });

                let data;
                const contentType = response.headers.get("content-type");
                if (contentType && contentType.indexOf("application/json") !== -1) {
                    data = await response.json();
                }

                if (response.ok && data) {
                    // Success
                    contactForm.reset();
                    alert('¡Mensaje enviado con éxito! Nos pondremos en contacto contigo pronto.');
                } else {
                    // Error from PHP or Server
                    const errorMsg = (data && data.message) ? data.message : 'El servidor no pudo procesar el envío (Error ' + response.status + '). Por favor, asegúrate de estar usando un entorno con soporte para PHP.';
                    alert(errorMsg);
                }
            } catch (error) {
                // Network error or unexpected crash
                console.error('Submission error:', error);
                alert('Error de conexión o configuración del servidor. Si estás probando localmente, asegúrate de tener PHP habilitado.');
            } finally {
                // Restore button
                submitBtn.disabled = false;
                submitBtn.innerText = originalBtnText;
            }
        });
    }
    /* --- Video Modal Logic --- */
    const videoModal = document.getElementById('video-modal');
    const modalIframe = document.getElementById('modal-iframe');
    const closeModal = document.querySelector('.close-modal');
    const videoItems = document.querySelectorAll('.video-item');

    if (videoModal && videoItems.length > 0) {

        // Open Modal
        videoItems.forEach(item => {
            item.addEventListener('click', () => {
                const iframe = item.querySelector('iframe');
                if (iframe) {
                    let src = iframe.src;
                    // Add autoplay if not present
                    if (!src.includes('autoplay=1')) {
                        src += (src.includes('?') ? '&' : '?') + 'autoplay=1';
                    }
                    modalIframe.src = src;
                    videoModal.style.display = 'flex'; // Use flex for centering
                    document.body.style.overflow = 'hidden'; // Prevent scrolling
                }
            });
        });

        // Close Modal Function
        const closeModalFunc = () => {
            videoModal.style.display = 'none';
            modalIframe.src = ''; // Stop video
            document.body.style.overflow = ''; // Restore scrolling
        };

        // Close on X
        if (closeModal) {
            closeModal.addEventListener('click', closeModalFunc);
        }

        // Close on Outside Click
        window.addEventListener('click', (e) => {
            if (e.target === videoModal) {
                closeModalFunc();
            }
        });

        // Close on Escape Key
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && videoModal.style.display === 'block') {
                closeModalFunc();
            }
        });
    }

    /* --- Privacy Notice Modal Logic --- */
    const privacyLinks = document.querySelectorAll('a[href="policies.html"]');
    if (privacyLinks.length > 0) {
        const privacyContentHTML = `
            <p>
                Este instrumento describe, de conformidad con la Ley Federal de Protección de Datos Personales en
                Posesión de los Particulares, los datos que la Persona Moral <strong>“EMMAU SOCIEDAD ANÓNIMA DE
                CAPITAL VARIABLE”</strong>, en adelante <strong>“EMMAU”</strong>, recopila del usuario al momento de
                utilizar su página web o establecer relaciones empresariales y comerciales con la misma por cualquier
                otro medio; de la misma forma se incluyen, conforme a la ley, la manera en que dichos datos son
                recopilados y el uso que se les da. También se da a conocer, mediante este aviso, la forma en que el
                usuario puede limitar el uso de dichos datos y el procedimiento para ejercer los derechos ARCO.
            </p>

            <h3>I. Responsable de la protección de los datos personales</h3>
            <p>
                Con fundamento en los artículos 15, 16 y sucesivos de la Ley Federal de Protección de Datos Personales
                en Posesión de los Particulares y su reglamento, se hace de su conocimiento que <strong>EMMAU</strong>,
                con domicilio ubicado en la calle Simón Bolívar número 192 Int. 1, colonia Americana, municipio de
                Guadalajara, Jalisco, C.P. 44150, es responsable de recabar, usar y proteger los datos personales de
                nuestros Clientes, en cumplimiento de los principios de licitud, calidad, consentimiento, información,
                finalidad, lealtad, proporcionalidad y responsabilidad, todos ellos dispuestos como principios rectores
                del manejo de datos personales de acuerdo con la Ley Federal de Protección de Datos Personales en
                Posesión de los Particulares, destinados a generar la confianza en cada uno de nuestros clientes para
                proporcionar sus datos personales.
            </p>

            <h3>II. Identidad y domicilio del encargado del tratamiento de los datos</h3>
            <p>
                La oficina de Tratamiento de datos personales es el área designada por EMMAU, encargada de la seguridad
                y el manejo responsable de sus datos personales, así como atender las solicitudes que el cliente pueda
                presentar para ejercer los derechos aquí descritos de acuerdo con el alcance y los procedimientos
                ordenados por la legislación aplicable y vigente en los Estados Unidos Mexicanos.
            </p>
            <div class="privacy-modal-contact">
                <p><strong>Contacto:</strong></p>
                <p><strong>Correo electrónico:</strong> <a href="mailto:info@emmauconstructora.com.mx">info@emmauconstructora.com.mx</a></p>
                <p><strong>Teléfono:</strong> 333 577 3630</p>
                <p><strong>Domicilio:</strong> Simón Bolívar #192 Int. 1, Colonia Americana, Guadalajara, Jalisco, C.P. 44150</p>
            </div>

            <h3>III. Finalidades primarias del tratamiento de los datos</h3>
            <p>
                De acuerdo con los art. 40, 41 y 42 del reglamento de la LFPDPPP, sus datos personales serán utilizados
                para las siguientes finalidades necesarias para establecer la relación comercial con EMMAU:
            </p>
            <ul>
                <li>Registro de clientes en nuestro sistema.</li>
                <li>Para establecer las formas de pago de nuestros productos y servicios.</li>
                <li>Para elaborar documentos CFDI vía correo electrónico.</li>
                <li>Para implementar distintos contratos legales aplicables a las relaciones comerciales con EMMAU.</li>
                <li>Para la aplicación y ejercicio de acciones legales en el incumplimiento de las relaciones comerciales.</li>
                <li>Para evaluar y celebrar convenios de reconocimiento de adeudos, reestructura y financiamiento.</li>
                <li>Para llevar a cabo la gestión y procesos de cobranza.</li>
                <li>Envío y recepción de pagos.</li>
                <li>Para el reconocimiento de firmas en distintas operaciones comerciales con EMMAU.</li>
                <li>Para solicitar referencias bancarias.</li>
                <li>Notificarle sobre nuevos productos y servicios.</li>
                <li>Para llevar a cabo las comunicaciones necesarias respecto de los servicios que contrate.</li>
                <li>Para atender sus quejas o sugerencias.</li>
                <li>Para atender a sus dudas y comentarios.</li>
                <li>Elaborar estadísticas de hábito de consumo de servicios.</li>
                <li>Evaluación de servicios prestados.</li>
                <li>Medir el tráfico en la Página Web y realizar funciones de análisis sobre la misma.</li>
            </ul>

            <h3>IV. Finalidades secundarias del tratamiento de los Datos</h3>
            <p>
                De manera adicional, utilizaremos su información personal para las siguientes finalidades secundarias,
                que no son necesarias para una relación comercial pero que nos ayudan a mantener cercanía con los
                clientes, así como promover nuestros productos y servicios:
            </p>
            <ul>
                <li>Para ofrecer ofertas y/o promociones.</li>
                <li>Para brindar apoyo publicitario.</li>
                <li>Entrega de obsequios e incentivos.</li>
                <li>Establecer alianzas comerciales.</li>
                <li>Brindar asesoría en proyectos de construcción.</li>
            </ul>

            <h3>V. Forma de recabar los Datos personales</h3>
            <p>La manera en la que EMMAU recaba los Datos Personales son:</p>
            <ul>
                <li>De manera personal, al llenar los formatos diseñados para tal efecto.</li>
                <li>A través de la página web: <a href="https://www.emmauconstructora.com.mx" target="_blank" rel="noopener noreferrer">www.emmauconstructora.com.mx</a></li>
                <li>A través de correo electrónico: <a href="mailto:info@emmauconstructora.com.mx">info@emmauconstructora.com.mx</a></li>
                <li>De manera telefónica: 333 577 3630</li>
            </ul>

            <h3>VI. Datos personales recabados</h3>
            <p>
                Para las finalidades anteriormente señaladas, podemos recabar todos o en parte, los siguientes datos
                personales:
            </p>
            <ul>
                <li>Nombre o razón social.</li>
                <li>Datos fiscales.</li>
                <li>Domicilio comercial y particular.</li>
                <li>Teléfono comercial y particular.</li>
                <li>Identificación oficial.</li>
                <li>Firma.</li>
                <li>Correo electrónico.</li>
                <li>Nombre del representante legal.</li>
            </ul>

            <h3>VII. Datos financieros, fiscales o patrimoniales</h3>
            <p>Para proporcionar el servicio, se recaban los siguientes datos financieros:</p>
            <ul>
                <li>Cuenta bancaria.</li>
                <li>CLABE Interbancaria.</li>
                <li>Información bancaria.</li>
            </ul>

            <h3>VIII. Datos sensibles</h3>
            <p>Le informamos que EMMAU no recaba datos sensibles de sus clientes o proveedores.</p>

            <h3>IX. Cookies y/o web beacons</h3>
            <p>
                Le informamos que en nuestros sitios de internet podemos hacer uso de cookies, web beacons y otras
                tecnologías de rastreo que nos permiten cumplir con las finalidades informadas en el presente Aviso de
                Privacidad.
            </p>
            <p>
                Se entiende por cookies y web beacons, los archivos de datos que se almacenan en el disco duro del
                equipo de cómputo o del dispositivo de comunicaciones electrónicas de un usuario al navegar en un sitio
                de internet específico, el cual permite intercambiar información de estado entre dicho sitio y el
                navegador del usuario. La información de estado puede revelar medios de identificación de sesión,
                autenticación o preferencias del usuario, así como cualquier dato almacenado por el navegador respecto
                al sitio de internet.
            </p>

            <h3>X. Consentimiento</h3>
            <p>
                De acuerdo con lo indicado en el artículo 8 de la Ley, se entenderá que el titular consiente tácitamente
                el tratamiento de sus datos, cuando habiéndose puesto a su disposición el presente Aviso de Privacidad,
                no manifiesta su oposición al respecto.
            </p>
            <p>
                Así mismo, declara y acepta que cuenta con el consentimiento de aquellos terceros de los cuales usted
                proporciona sus datos, en el entendido de que dichos datos se regirán por el presente Aviso de
                Privacidad.
            </p>

            <h3>XI. Transferencia</h3>
            <p>
                Únicamente transferiremos sus datos personales a terceros, nacionales o extranjeros, que estén
                relacionados jurídica o comercialmente con nosotros para cumplir con las finalidades descritas en el
                Aviso de Privacidad y tomando en cuenta las excepciones previstas en el artículo 37 de la Ley, así como
                a realizar esta transferencia en los términos fijados en su reglamento.
            </p>
            <p>Podremos transferir sus datos personales conforme a lo siguiente:</p>
            <h4>Destinatario de los datos personales</h4>
            <ul>
                <li>Servicio de Administración Tributaria.</li>
                <li>Socios comerciales/filiales.</li>
                <li>Notarías Públicas.</li>
                <li>Abogados externos/despachos de cobranza.</li>
            </ul>
            <h4>Finalidades de la transferencia</h4>
            <ul>
                <li>Para cumplir con la legislación fiscal aplicable.</li>
                <li>Para complementar o ampliar la atención, los servicios y los fines comerciales.</li>
                <li>Para las investigaciones en Buró de Crédito.</li>
                <li>Para la protocolización de los distintos instrumentos notariales derivados de las relaciones comerciales.</li>
                <li>Para las gestiones legales y de cobranza necesarias.</li>
            </ul>

            <h3>XII. Resguardo en el manejo de los datos personales</h3>
            <p>
                La confidencialidad de los Datos Personales está garantizada y los mismos están protegidos por medidas
                de seguridad administrativas, técnicas y físicas, para evitar daño, pérdida, alteración, destrucción, uso,
                acceso o divulgación indebida; por ejemplo, los Datos Personales se encuentran en una base de datos
                interna, cuya administración es a través de claves de acceso que cambian en forma periódica y permitido
                el ingreso sólo a personas autorizadas; además, contamos con convenios de confidencialidad con el
                personal que maneja sus datos personales; entre otras medidas.
            </p>
            <p>
                La obligación de confidencialidad de las personas que participan en el tratamiento de sus datos
                personales subsiste aun después de terminada la relación con EMMAU; sin embargo, este no se hará
                responsable por el mal uso de los datos personales que pudieran realizar excolaboradores, aprovechándose
                de su función o puesto, a manera de beneficio personal o con la finalidad de dañar a EMMAU.
            </p>

            <h3>XIII. Limitación o revocación en el uso y divulgación de sus datos</h3>
            <p>
                En el caso de que por cualquier situación usted requiera limitar el alcance, en todo o en parte, del uso
                y/o divulgación de sus datos personales, así como revocar el consentimiento para el tratamiento de
                estos, ponemos a su disposición la <strong>SOLICITUD PARA LIMITAR EL USO O DIVULGACIÓN</strong>, que
                podrá solicitar en la oficina respectiva de manera presencial o por medio de correo electrónico.
            </p>
            <p>
                Esta solicitud seguirá el mismo procedimiento empleado para la solicitud de derechos ARCO, el cual se
                detalla en el siguiente apartado.
            </p>

            <h3>XIV. Procedimiento para ejercer derechos ARCO</h3>
            <p>
                Conforme a la Ley, el titular, por sí o mediante representante legal debidamente acreditado, podrá ejercer
                sus derechos de acceso, rectificación, cancelación y oposición directamente en EMMAU.
            </p>
            <ul>
                <li><strong>I) Acceso.</strong> Usted podrá solicitar en todo momento conocer qué datos suyos han sido recabados y conserva el responsable.</li>
                <li><strong>II) Rectificación.</strong> En caso de que alguno de sus datos sea inexacto o incompleto podrá solicitar su corrección, debiendo adjuntar la documentación que acredite dicha modificación.</li>
                <li><strong>III) Cancelación.</strong> Podrá solicitarse en todo momento la cancelación de los datos; en caso de ser procedente la solicitud, los datos entrarán al período de bloqueo en el cual no podrán ser tratados de ninguna manera para su posterior supresión.</li>
                <li><strong>IV) Oposición.</strong> En todo momento el titular podrá negarse por causa justificada al tratamiento de sus datos personales.</li>
            </ul>
            <h4>Procedimiento:</h4>
            <p>
                Pida la Solicitud de Derechos ARCO, en ATENCIÓN DE DATOS PERSONALES o vía correo electrónico (indicado
                en el apartado de contacto) para su posterior llenado, identificando con precisión los datos respecto de
                los cuales solicite el acceso, rectificación, cancelación u oposición, anexando alguno de los documentos
                de identificación que se señalan en la solicitud con el fin de acreditar su identidad o la personalidad
                con la que realiza la solicitud.
            </p>
            <p>
                Una vez lleno este formulario deberá entregarse nuevamente al departamento encargado para tal efecto,
                agregando una copia de la solicitud completada donde se plasmará la fecha de recepción correspondiente,
                misma que servirá como acuse de recibo; podrán adjuntarse aquellos documentos que sean relevantes para
                la solicitud en cuestión.
            </p>
            <p>
                Su solicitud será contestada de manera presencial o vía correo electrónico en un término de veinte días
                hábiles contados a partir de la fecha de recepción señalada en el acuse de recibo. Este plazo podrá
                ampliarse por veinte días adicionales cuando existan causas que lo justifiquen; esta situación se
                notificará al titular de acuerdo con lo establecido por el artículo 97 del Reglamento de la Ley.
            </p>
            <p>
                En caso de que su solicitud sea procedente de conformidad con la Ley y demás normatividad vigente, se
                otorgará el acceso, se rectificarán o cancelarán sus datos, se hará efectivo su derecho de oposición o se
                tendrá por revocado el consentimiento, dentro de los quince días siguientes a la fecha en que se dé
                respuesta a su solicitud. Este plazo podrá ampliarse por quince días adicionales cuando existan causas
                que lo justifiquen.
            </p>
            <p>
                Si usted considera que su derecho de protección de datos personales ha sido lesionado por alguna
                conducta de nuestro personal o de nuestras actuaciones o respuestas, o presume que en el tratamiento de
                sus datos personales existe alguna violación a las disposiciones previstas en la Ley Federal de
                Protección de Datos Personales en Posesión de los Particulares, podrá interponer la queja o denuncia
                correspondiente ante el INAI; para más información visite:
                <a href="https://www.ifai.org.mx" target="_blank" rel="noopener noreferrer">www.ifai.org.mx</a>.
            </p>

            <h3>XV. Cambios en el aviso de privacidad</h3>
            <p>
                Nos reservamos el derecho de efectuar en cualquier momento modificaciones o actualizaciones al presente
                aviso de privacidad, derivado de novedades legislativas, políticas internas o nuevos requerimientos para
                la prestación u ofrecimiento de nuestro servicio. A fin de que todos nuestros clientes conozcan dichas
                modificaciones estarán disponibles a través de los siguientes medios:
            </p>
            <ul>
                <li><strong>A)</strong> Nuestra página de internet: <a href="https://www.emmauconstructora.com.mx" target="_blank" rel="noopener noreferrer">www.emmauconstructora.com.mx</a></li>
                <li><strong>B)</strong> A través de mensajes publicados en nuestras oficinas.</li>
            </ul>

            <div class="privacy-modal-consent">
                Una vez leído y comprendido lo indicado en el presente Aviso de Privacidad de EMMAU doy mi
                consentimiento para que mis datos personales sean tratados conforme a los términos y condiciones del
                presente instrumento.
            </div>
        `;

        const modalOverlay = document.createElement('div');
        modalOverlay.id = 'privacy-modal';
        modalOverlay.className = 'privacy-modal-overlay';
        modalOverlay.setAttribute('role', 'dialog');
        modalOverlay.setAttribute('aria-modal', 'true');
        modalOverlay.setAttribute('aria-labelledby', 'privacy-modal-title');
        modalOverlay.innerHTML = `
            <div class="privacy-modal-dialog">
                <div class="privacy-modal-header">
                    <h2 id="privacy-modal-title">Aviso de Privacidad</h2>
                    <button type="button" class="privacy-modal-close" aria-label="Cerrar">&times;</button>
                </div>
                <div class="privacy-modal-body">${privacyContentHTML}</div>
                <div class="privacy-modal-footer">
                    <button type="button" class="privacy-modal-btn">Cerrar</button>
                </div>
            </div>
        `;
        document.body.appendChild(modalOverlay);

        const openPrivacyModal = (e) => {
            e.preventDefault();
            modalOverlay.classList.add('open');
            document.body.style.overflow = 'hidden';
        };

        const closePrivacyModal = () => {
            modalOverlay.classList.remove('open');
            document.body.style.overflow = '';
        };

        privacyLinks.forEach(link => link.addEventListener('click', openPrivacyModal));
        modalOverlay.querySelector('.privacy-modal-close').addEventListener('click', closePrivacyModal);
        modalOverlay.querySelector('.privacy-modal-btn').addEventListener('click', closePrivacyModal);
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) closePrivacyModal();
        });
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalOverlay.classList.contains('open')) {
                closePrivacyModal();
            }
        });
    }

});
