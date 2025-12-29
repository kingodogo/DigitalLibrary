export class Router {
    constructor() {
        this.routes = new Map();
        this.currentRoute = null;
        this.isNavigating = false;
        this.init();
    }

    init() {
        window.addEventListener('popstate', () => {
            if (!this.isNavigating) {
                this.handleRoute();
            }
        });
        this.handleRoute();
    }

    route(path, handler) {
        this.routes.set(path, handler);
    }

    navigate(path, replace = false) {
        if (this.isNavigating) return;
        if (window.location.pathname === path) return;
        
        this.isNavigating = true;
        
        try {
            if (replace) {
                window.history.replaceState({}, '', path);
            } else {
                window.history.pushState({}, '', path);
            }
            
            setTimeout(() => {
                this.handleRoute();
                this.isNavigating = false;
            }, 0);
        } catch (error) {
            this.isNavigating = false;
        }
    }

    handleRoute() {
        if (this.isNavigating) return;
        
        const path = window.location.pathname;
        const route = this.matchRoute(path);
        
        if (route) {
            this.currentRoute = route;
            try {
                route.handler(route.params);
            } catch (error) {
                // Silent error handling
            }
        } else {
            if (path !== '/') {
                this.navigate('/', true);
            }
        }
    }

    matchRoute(path) {
        if (!path.startsWith('/')) {
            path = '/' + path;
        }

        for (const [pattern, handler] of this.routes.entries()) {
            const params = {};
            const patternParts = pattern.split('/').filter(p => p);
            const pathParts = path.split('/').filter(p => p);

            if (pattern === '/' && path === '/') {
                return { handler, params };
            }

            if (patternParts.length !== pathParts.length) {
                continue;
            }

            let matches = true;
            for (let i = 0; i < patternParts.length; i++) {
                const patternPart = patternParts[i];
                const pathPart = pathParts[i];

                if (patternPart.startsWith(':')) {
                    const paramName = patternPart.slice(1);
                    params[paramName] = pathPart;
                } else if (patternPart !== pathPart) {
                    matches = false;
                    break;
                }
            }

            if (matches) {
                return { handler, params };
            }
        }

        return null;
    }

    getCurrentPath() {
        return window.location.pathname;
    }
}
