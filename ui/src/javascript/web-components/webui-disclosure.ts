/**
 * Class. Web component that shows/hides content.
 */
class WebUIDisclosure extends HTMLElement {
    protected trigger: HTMLButtonElement | null;
    protected content: HTMLElement | null;
    private bindEscapeKey?: boolean;
    private bindClickOutside?: boolean;

    constructor() {
        super();

        this.trigger = this.querySelector('[data-trigger]');
        this.content = this.querySelector('[data-content]');
        this.bindEscapeKey = this.hasAttribute('data-bind-escape-key');
        this.bindClickOutside = this.hasAttribute('data-bind-click-outside');

        if (!this.trigger || !this.content) return;
    }

    /**
     * Setup event listeners and accessibility attributes.
     */
    public connectedCallback(): void {
        // Moved trigger event listener from constructor() so that <webui-popover> fallback behaviour works.
        this.trigger?.addEventListener('click', this);

        document.addEventListener('keyup', (e: KeyboardEvent) =>
            this.handleGlobalKeyup(e),
        );
        document.addEventListener('click', (e: MouseEvent) =>
            this.handleGlobalClick(e),
        );

        this.setupA11y();
    }

    /**
     * Remove global event listeners.
     */
    public disconnectedCallback(): void {
        document.removeEventListener('keyup', this.handleGlobalKeyup);
        document.removeEventListener('click', this.handleGlobalClick);
    }

    /**
     * Handle web component event listeners.
     */
    public handleEvent(e: MouseEvent): void {
        const target = e.currentTarget as HTMLElement;
        const isExpanded =
            target?.getAttribute('aria-expanded') === 'true' || false;

        target?.setAttribute('aria-expanded', Boolean(!isExpanded).toString());
        if (!isExpanded) {
            this.content?.removeAttribute('hidden');
        } else {
            this.content?.setAttribute('hidden', 'until-found');
        }
    }

    /**
     * Setup accessibility attributes.
     */
    protected setupA11y(): void {
        this.trigger?.removeAttribute('hidden');
        this.trigger?.setAttribute('aria-expanded', 'false');
        this.content?.setAttribute('hidden', 'until-found');

        // Auto-generate unique 'id' and 'aria-controls' attributes, using button 'parentElement' className or nodeName as a sensible prefix (only if the content to be shown does not already have an 'id').
        if (this.trigger?.parentElement) {
            const contentId = this.content?.id || null;
            const unique = this.randomString(
                this.trigger.parentElement.classList[0] ||
                    this.trigger.parentElement.nodeName.toLowerCase(),
            );

            this.content?.setAttribute('id', contentId ?? unique);
            this.trigger.setAttribute('aria-controls', contentId ?? unique);
        }
    }

    /**
     * Generate a random string using a given prefix.
     */
    private randomString(string: string): string {
        const random = `${string}-${Math.random()
            .toString(36)
            .substring(2, 15)}`;

        return random;
    }

    /**
     * Hide disclosure content.
     */
    private hideContent(e?: KeyboardEvent): void {
        if (this.trigger?.getAttribute('aria-expanded') === 'true') {
            this.trigger?.setAttribute('aria-expanded', 'false');
            this.content?.setAttribute('hidden', 'until-found');

            // Set keyboard :FOCUS on the trigger button.
            if (e?.type === 'keyup') {
                this.trigger?.focus();
            }
        }
    }

    /**
     * Handle global 'keyup' event to close disclosure.
     */
    protected handleGlobalKeyup(e: KeyboardEvent): void {
        if (this.bindEscapeKey && e.code === 'Escape') {
            this.hideContent(e);
        }
    }

    /**
     * Handle global 'click' event to close disclosure.
     */
    protected handleGlobalClick(e: MouseEvent): void {
        if (this.bindClickOutside) {
            const target = e.target as HTMLElement;
            const insideButton = this.trigger?.contains(target);
            const insideContent = this.content?.contains(target);

            if (!insideButton && !insideContent) {
                this.hideContent();
            }
        }
    }
}

customElements.define('webui-disclosure', WebUIDisclosure);
export default WebUIDisclosure;
