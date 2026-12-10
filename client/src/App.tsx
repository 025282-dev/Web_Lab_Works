import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { useLots } from './hooks/useLots';
import { CatalogPage } from './pages/CatalogPage';
import { LotDetailsPage } from './pages/LotDetailsPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  const { lots, status, error, retry, addLot, updateLot, placeBid, deleteLot } = useLots();

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<Layout />}>
          <Route
            path="/"
            element={
              <CatalogPage
                lots={lots}
                status={status}
                error={error}
                onRetry={retry}
                onAddLot={addLot}
                onPlaceBid={placeBid}
              />
            }
          />
          <Route
            path="/lots/:id"
            element={
              <LotDetailsPage
                lots={lots}
                status={status}
                onUpdateLot={updateLot}
                onPlaceBid={placeBid}
                onDeleteLot={deleteLot}
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}