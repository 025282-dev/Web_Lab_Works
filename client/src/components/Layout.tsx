import {Outlet} from 'react-router-dom';
import {Header} from './Header';

export function Layout() {
    return (
        <div className="app-layout">
            <Header />
            <main className="container main-content">
                <Outlet />
            </main>
            <footer className="site-footer">
                <div className="container"> Міні-аукціон © 2026</div>
            </footer>
        </div>
    );
}
