import {Link} from 'react-router-dom';

export function NotFoundPage() {
    return (
        <section className='not-Found'>
            <h1>404 - Сторінку не знайдено</h1>
            <p>Запитаний маршрут не існує</p>
            <Link to="/" className='btn-primary'>
                На головну
            </Link>
        </section>
    );
}