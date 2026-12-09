import { useEffect } from 'react';
import MoviesTable from '../components/organisms/MoviesTable';
import { useAppDispatch, useAppSelector } from '../store';
import { loadMovies } from '../store/moviesSlice';

export default function MovieList() {
  const dispatch = useAppDispatch();
  const { page, year, winner } = useAppSelector((state) => state.movies);

  useEffect(() => {
    dispatch(loadMovies());
  }, [dispatch, page, year, winner]);

  return (
    <section className="card">
      <h2 className="card__title">List movies</h2>
      <MoviesTable />
    </section>
  );
}
