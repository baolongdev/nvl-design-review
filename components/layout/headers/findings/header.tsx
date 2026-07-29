import { TopBar } from '../top-bar';
import { FindingsFilter } from './filter';
import { FindingsDisplayOptions } from './display-options';

export default function FindingsHeader({
   title = 'Kết quả tiêu chí',
   subtitle,
}: {
   title?: string;
   subtitle?: React.ReactNode;
}) {
   return (
      <div className="w-full flex flex-col items-center">
         <TopBar title={title} subtitle={subtitle} searchPlaceholder="Tìm theo mã, tên tiêu chí…" />
         <div className="w-full flex justify-between items-center border-b py-1.5 px-6 h-10 gap-3">
            <FindingsFilter />
            <FindingsDisplayOptions />
         </div>
      </div>
   );
}
