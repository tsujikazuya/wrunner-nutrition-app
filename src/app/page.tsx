import { TrainingService } from '@/services/TrainingService';
import { FlyerService } from '@/services/FlyerService';
import InputForm from './components/InputForm';

export default function Home() {
  const trainingOptions = TrainingService.getTrainingOptions();
  const featuredItems = FlyerService.getAllItems().slice(0, 4); // Show top 4 items

  return (
    <main className="container">
      <h1 className="title">RUNNER NUTRITION</h1>
      <p style={{ textAlign: 'center', color: '#b0b0b0', marginBottom: '20px' }}>
        ランナーのための栄養管理・献立提案アプリ
      </p>

      {/* Featured Flyers Section */}
      <div style={{ marginBottom: '25px' }}>
        <h3 style={{ color: 'var(--secondary-color)', marginBottom: '10px' }}>本日の特売チラシ情報</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
          {featuredItems.map(item => (
            <div key={item.id} style={{ background: '#222', padding: '10px', borderRadius: '6px', fontSize: '0.9em' }}>
              <div style={{ fontWeight: 'bold' }}>{item.name}</div>
              <div style={{ color: 'var(--success-color)' }}>¥{item.price}</div>
              <div style={{ fontSize: '0.8em', color: '#888' }}>{FlyerService.getStores().find(s => s.id === item.store_id)?.name}</div>
            </div>
          ))}
        </div>
      </div>

      <InputForm trainingOptions={trainingOptions} />
    </main>
  );
}
