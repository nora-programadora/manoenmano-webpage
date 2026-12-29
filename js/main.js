;(function () {
	
	'use strict';

	// Lugares de Fundadora disponibles. Se actualiza manualmente por ahora.
	var SPOTS_LEFT = 42;

	var owlCarousel = function(){

        new WOW().init();

        $('.owl-carousel').owlCarousel({
            items : 4,
            loop  : true,
            margin : 170,
            center : true,
            smartSpeed :900,
            nav:true,
            navText: [
                "<i class='fa carousel-left-arrow fa-chevron-left'></i>",
                "<i class='fa carousel-right-arrow fa-chevron-right'></i>"
            ],responsiveClass:true,
            responsive:{
                0:{
                    items:1,
                    nav:true
                },
                600:{
                    items:1,
                    nav:true,
                    margin : 120,
                },
                1000:{
                    items:3,
                    nav:true,
                    loop:true,
                    autoplay: true,
                    autoplayTimeout: 1500,
                    navText: [
                        "<i class='fa carousel-left-arrow fa-chevron-left'></i>",
                        "<i class='fa carousel-right-arrow fa-chevron-right'></i>"
                    ],
                }
            }
        });

	};

	// Acordeón de "Si vendes" / "Si compras":
	// con mouse se abre al pasar el cursor; en pantallas táctiles o chicas, al hacer scroll.
	var painsAccordion = function() {
		var grid = document.querySelector('.pains-grid');
		if (!grid || !window.matchMedia) { return; }

		var hoverMode = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)');
		var STAGGER = 90; // ms entre un elemento y el siguiente
		var cols = $(grid).find('.pains-col').toArray();

		var setItem = function(li, open, order) {
			li.style.setProperty('--pains-delay', (order * STAGGER) + 'ms');
			li.classList.toggle('is-open', open);
		};

		var syncCol = function(col) {
			var open = !!col.querySelector('li.is-open');
			col.classList.toggle('is-open', open);
			col.querySelector('.pains-toggle').setAttribute('aria-expanded', String(open));
		};

		var setCol = function(col, open) {
			$(col).find('li').each(function(i) { setItem(this, open, open ? i : 0); });
			syncCol(col);
		};

		var openOnly = function(col) {
			cols.forEach(function(other) {
				var open = other === col;
				if (other.classList.contains('is-open') !== open) { setCol(other, open); }
			});
		};

		// Abre cada elemento cuando su posición final entra en pantalla.
		// "pending" es la altura que aún falta por desplegar arriba de él.
		var revealOnScroll = function() {
			if (hoverMode.matches) { return; }
			var limit = window.innerHeight * 0.85;
			var pending = 0, order = 0, lastTop = null;

			cols.forEach(function(col) {
				var colTop = col.getBoundingClientRect().top;
				if (colTop === lastTop) { pending = 0; } // columnas lado a lado
				lastTop = colTop;

				$(col).find('li').each(function() {
					var rect = this.getBoundingClientRect();
					var manual = col.hasAttribute('data-manual');
					if (!manual && !this.classList.contains('is-open') && rect.top + pending < limit) {
						setItem(this, true, order++);
					}
					if (!manual || this.classList.contains('is-open')) {
						pending += this.firstElementChild.scrollHeight - rect.height;
					}
				});
				syncCol(col);
			});
		};

		cols.forEach(function(col) {
			$(col).on('mouseenter', function() {
				// No abrir si la página se está desplazando sola hacia otra sección
				if (hoverMode.matches && !$('html, body').is(':animated')) { openOnly(col); }
			});

			$(col).find('.pains-toggle').on('click', function(e) {
				var isOpen = col.classList.contains('is-open');
				if (hoverMode.matches) {
					// El clic del mouse llega con la lista ya abierta por el hover; solo el teclado la cierra
					var byKeyboard = e.originalEvent && e.originalEvent.detail === 0;
					openOnly(isOpen && byKeyboard ? null : col);
				} else {
					col.setAttribute('data-manual', '');
					setCol(col, !isOpen);
				}
			});
		});

		// Antes de saltar a otra sección, desplegar sin animación para que el destino no se mueva
		$(document).on('pains:settle', function() {
			if (hoverMode.matches) { return; }
			grid.classList.add('is-instant');
			cols.forEach(function(col) {
				if (!col.hasAttribute('data-manual')) { setCol(col, true); }
			});
			void grid.offsetHeight;
			grid.classList.remove('is-instant');
		});

		grid.classList.add('is-accordion', 'is-instant');
		cols.forEach(syncCol);
		void grid.offsetHeight;
		grid.classList.remove('is-instant');

		$(window).on('scroll resize load', revealOnScroll);
		revealOnScroll();
	};

	// Animaciones de "¿Cómo funciona?": cada columna se anima al entrar en pantalla
	var howItWorks = function() {
		var cols = document.querySelectorAll('.how-col');
		if (!cols.length || !('IntersectionObserver' in window)) { return; }

		var STAGGER = 0.12; // segundos entre un texto y el siguiente

		var observer = new IntersectionObserver(function(entries) {
			entries.forEach(function(entry) {
				if (entry.isIntersecting) { entry.target.classList.add('is-in'); }
				// La flotación se pausa fuera de pantalla
				entry.target.classList.toggle('is-live', entry.isIntersecting);
			});
		}, { threshold: 0.2 });

		cols.forEach(function(col) {
			$(col).find('h1, h2, p, li, .step-badge').each(function(i) {
				this.classList.add('how-item');
				this.style.setProperty('--how-delay', (0.1 + i * STAGGER).toFixed(2) + 's');
			});
			observer.observe(col);
		});

		document.documentElement.classList.add('how-ready');
	};

    $.fn.goTo = function() {
        $(document).trigger('pains:settle');
        $('html, body').animate({
            scrollTop: ($(this).offset().top - $('.site-header').outerHeight()) + 'px'
        }, 'slow');
        return this; // for chaining...
    }

	$(function(){
		owlCarousel();
		painsAccordion();
		howItWorks();

		$('#spots-left').text(SPOTS_LEFT);

		// Sombra y logo compacto al hacer scroll
		var $header = $('.site-header');
		var onScroll = function() {
			$header.toggleClass('is-scrolled', $(window).scrollTop() > 10);
		};
		$(window).on('scroll', onScroll);
		onScroll();

		// En mobile, cerrar el menú al elegir una opción
		$('.site-header .nav-link').on('click', function() {
			var $collapse = $('#navbarSupportedContent');
			if ($collapse.hasClass('show')) { $collapse.collapse('hide'); }
		});
	});


}());