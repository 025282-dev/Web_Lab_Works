import {useEffect, useState} from 'react';
import { createLotApi, deleteLotApi, fetchLots, updateLotApi } from '../api/lots';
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

const addLot = async (values: LotFormValues) => {
    const created = await createLotApi(values);
    setLots((prev) => [created, ...prev]);
};

const updateLot = async (id: number, values: LotFormValues) => {
    const updated = await updateLotApi(id,values);
    setLots((prev) => prev.map((lot) => (lot.id === id ? updated : lot)));
};

const placeBid = async (id: number, amount: number) => {
    const updated = await updateLotApi(id, { currentPrice: amount});
    setLots((prev) => prev.map((lot) => (lot.id === id ? updated: lot)));
};

const deleteLot = async (id: number) => {
  await deleteLotApi(id);
  setLots((prev) => prev.filter((lot) => lot.id !== id));
};

return { lots, status, error, retry, addLot, updateLot, placeBid, deleteLot };
}