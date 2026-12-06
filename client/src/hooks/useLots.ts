import {useEffect, useState} from 'react';
import {fetchLots} from '../api/lots';
import type {Lot, LotFormValues} from '../types/lot';

export type LoadStatus = 'loading' | 'success' | 'error';

export function useLots() {
    const [lots, setLots] = useState<Lot[]>([]);
    const [status, setStatus] = useState<LoadStatus>('loading');
    const [error, setError] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    
    useEffect(() => {
        const controller = new AbortController();

        fetchLots(controller.signal)
            .then((data) => {
                setLots(data);
                setStatus('success');
            }
            )
            .catch((err: unknown) => {
                if (err instanceof DOMException && err.name === 'AbortError') {
                    return;
                }
                const message = err instanceof Error ? err.message : 'Unknown error';
                setError(message);
                setStatus('error');
            });

        return () => {
            controller.abort();
        };
    }, [reloadKey]);

    const retry = () => {
        setStatus('loading');
        setError(null);
        setReloadKey((prev) => prev + 1);
    }

    const addLot = (newLot: LotFormValues) => {
        