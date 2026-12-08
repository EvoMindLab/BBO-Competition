// Figure lightbox and table-of-contents highlighting, shared by all pages.
(function () {
    // Click a figure to see it full size.
    var box = document.createElement("div");
    box.id = "lightbox";
    box.innerHTML = '<img alt="">';
    document.body.appendChild(box);
    box.addEventListener("click", function () { box.classList.remove("show"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") box.classList.remove("show"); });
    document.querySelectorAll("figure img").forEach(function (img) {
        img.addEventListener("click", function () {
            box.firstChild.src = img.src;
            box.firstChild.alt = img.alt;
            box.classList.add("show");
        });
    });

    // Mark the section currently being read in the side table of contents.
    var links = document.querySelectorAll(".toc a");
    var sections = document.querySelectorAll(".content section[id]");
    if (!links.length) return;
    function update() {
        var current = sections[0].id;
        sections.forEach(function (s) { if (s.getBoundingClientRect().top <= 140) current = s.id; });
        if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = sections[sections.length - 1].id;
        links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + current); });
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
})();

// Sideways-scrolling edition cards on the landing page: arrow buttons, and drag with the mouse
// (touch screens and trackpads scroll natively).
(function () {
    document.querySelectorAll(".carousel").forEach(function (box) {
        var track = box.querySelector(".editions");
        var nav = box.querySelector(".carousel-nav");
        var prev = box.querySelector(".prev");
        var next = box.querySelector(".next");
        if (!track || !nav) return;

        // Distance from the left edge of the track to the next (dir 1) or previous (dir -1) card.
        function offset(dir) {
            var edge = track.getBoundingClientRect().left + 2;
            var cards = Array.prototype.slice.call(track.querySelectorAll(".edition"));
            if (dir < 0) cards.reverse();
            for (var i = 0; i < cards.length; i++) {
                var d = cards[i].getBoundingClientRect().left - edge;
                if (dir > 0 ? d > 5 : d < -5) return d;
            }
            return dir * track.scrollWidth;
        }
        function update() {
            var max = track.scrollWidth - track.clientWidth;
            nav.hidden = max <= 1;
            prev.disabled = track.scrollLeft <= 1;
            next.disabled = track.scrollLeft >= max - 1;
        }
        // Animate by hand with snapping switched off: smooth scrolling into a snapping track is unreliable in some browsers.
        var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        function go(dir) {
            var from = track.scrollLeft;
            var to = Math.max(0, Math.min(from + offset(dir), track.scrollWidth - track.clientWidth));
            if (reduce) { track.scrollLeft = to; return; }
            var start = null, done = false;
            function finish() {
                if (done) return;
                done = true;
                track.classList.remove("moving");
                track.scrollLeft = to;
            }
            track.classList.add("moving");
            requestAnimationFrame(function frame(now) {
                if (done) return;
                if (start === null) start = now;
                var k = Math.min((now - start) / 380, 1);
                track.scrollLeft = from + (to - from) * (1 - Math.pow(1 - k, 3));
                if (k < 1) requestAnimationFrame(frame); else finish();
            });
            setTimeout(finish, 450); // in case animation frames are throttled
        }
        prev.addEventListener("click", function () { go(-1); });
        next.addEventListener("click", function () { go(1); });
        track.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        update();

        var startX = 0, startLeft = 0, down = false, moved = false;
        track.addEventListener("pointerdown", function (e) {
            if (e.pointerType !== "mouse" || e.button !== 0) return;
            down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
        });
        window.addEventListener("pointermove", function (e) {
            if (!down) return;
            var dx = e.clientX - startX;
            if (!moved && Math.abs(dx) > 5) { moved = true; track.classList.add("dragging"); }
            if (moved) track.scrollLeft = startLeft - dx;
        });
        window.addEventListener("pointerup", function () {
            if (!down) return;
            down = false;
            if (!moved) return;
            // Let the cards snap into place from where the drag stopped.
            var left = track.scrollLeft;
            track.classList.remove("dragging");
            track.scrollLeft = left;
        });
        // A drag must not open the card it started on.
        track.addEventListener("click", function (e) {
            if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
        }, true);
        track.addEventListener("dragstart", function (e) { e.preventDefault(); });
    });
})();
