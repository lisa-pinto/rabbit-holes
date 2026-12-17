import { QuartzComponent } from '@quartz-community/types';

interface ConnectedTopicsOptions {
    /** Heading shown above the list. */
    title: string;
    /** Tags that never count as a connection (e.g. a tag every note has). */
    ignoreTags: string[];
    /** Hide the whole section when no other page shares a tag. */
    hideWhenEmpty: boolean;
    /** Maximum number of pages to list; 0 means no limit. */
    limit: number;
}
declare const _default: (opts?: Partial<ConnectedTopicsOptions>) => QuartzComponent;

export { _default as ConnectedTopics, type ConnectedTopicsOptions };
