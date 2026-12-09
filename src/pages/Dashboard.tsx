import { useEffect } from 'react';
import MultipleWinnersPanel from '../components/organisms/MultipleWinnersPanel';
import ProducerIntervalsPanel from '../components/organisms/ProducerIntervalsPanel';
import TopStudiosPanel from '../components/organisms/TopStudiosPanel';
import WinnersByYearPanel from '../components/organisms/WinnersByYearPanel';
import { useAppDispatch } from '../store';
import { loadMultipleWinners, loadProducerIntervals, loadStudios } from '../store/dashboardSlice';

export default function Dashboard() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(loadMultipleWinners());
    dispatch(loadStudios());
    dispatch(loadProducerIntervals());
  }, [dispatch]);

  return (
    <div className="dashboard">
      <MultipleWinnersPanel />
      <TopStudiosPanel />
      <ProducerIntervalsPanel />
      <WinnersByYearPanel />
    </div>
  );
}
