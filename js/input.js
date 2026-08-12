const Input = {

    keys: Object.create(null),

    init() {

        window.addEventListener("keydown", (e) => {

            const activeTag = document.activeElement && document.activeElement.tagName;
            if (activeTag === "INPUT" || activeTag === "TEXTAREA") {
                return;
            }

            this.keys[e.key.toLowerCase()] = true;

            if (
                [
                    "arrowup",
                    "arrowdown",
                    "arrowleft",
                    "arrowright",
                    " "
                ].includes(e.key.toLowerCase())
            ) {
                e.preventDefault();
            }
        });

        window.addEventListener("keyup", (e) => {

            const activeTag = document.activeElement && document.activeElement.tagName;
            if (activeTag === "INPUT" || activeTag === "TEXTAREA") {
                return;
            }

            this.keys[e.key.toLowerCase()] = false;
        });

        window.addEventListener("blur", () => {
            this.keys = Object.create(null);
        });
    },

    _normalize(x, y) {

        if (x === 0 && y === 0) {
            return { x: 0, y: 0 };
        }

        const len = Math.hypot(x, y);

        return { x: x / len, y: y / len };
    },

    p1Vector() {

        let x = 0;
        let y = 0;

        if (this.keys["a"]) x -= 1;
        if (this.keys["d"]) x += 1;
        if (this.keys["w"]) y -= 1;
        if (this.keys["s"]) y += 1;

        return this._normalize(x, y);
    },

    p2Vector() {

        let x = 0;
        let y = 0;

        if (this.keys["arrowleft"]) x -= 1;
        if (this.keys["arrowright"]) x += 1;
        if (this.keys["arrowup"]) y -= 1;
        if (this.keys["arrowdown"]) y += 1;

        return this._normalize(x, y);
    }
};