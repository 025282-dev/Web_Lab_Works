export type ServiceCategory = 'seo' | 'web' | 'support';

export type FilterCategory = 'all' | ServiceCategory;

export interface Service {
    id: number;
    title: string;
    category: ServiceCategory;
    shortDesc: string;
    price: string;
    fullDesc: string;
}