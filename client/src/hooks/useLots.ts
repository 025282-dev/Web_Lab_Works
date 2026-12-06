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

const addLot = (values: LotFormValues) => {
    setLots((prev) => {
      const nextId = prev.reduce((max, lot) => Math.max(max, lot.id), 0) + 1;
      const newLot: Lot = {
        id: nextId,
        ...values,
        currentPrice: values.startingPrice,
        status: 'active',
      };
      return [newLot, ...prev];
    });
  };

    const updateLot = (id: number, values: LotFormValues) => {
        setLots((prev) =>
            prev.map((lot) =>
                lot.id === id
                    ? { ...lot, ...values, currentPrice: Math.max(lot.currentPrice, values.startingPrice)
                    }
                    : lot
            ),
        );
    };

const placeBid = (id: number, amount: number) => {
    setLots((prev) =>
        prev.map((lot) =>
            lot.id === id && lot.status === 'active' && amount > lot.currentPrice
                ? { ...lot, currentPrice: amount }
                : lot
        ),
    );
}

return { lots, status, error, retry, addLot, updateLot, placeBid };
}