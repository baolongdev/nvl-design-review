import { TopBar } from '../top-bar';

export default function SettingsHeader({ title = 'Cài đặt' }: { title?: string }) {
   return (
      <div className="w-full flex flex-col items-center">
         <TopBar title={title} showSearch={false} />
      </div>
   );
}
