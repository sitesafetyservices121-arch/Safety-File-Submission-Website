import Link from 'next/link';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  iconSize?: number;
  textSize?: string;
}

const Logo = ({ className, iconSize = 32, textSize = 'text-2xl' }: LogoProps) => {
  return (
    <Link
      href="/"
      className={cn(
        'flex items-center gap-2 font-bold text-white',
        textSize,
        className
      )}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 256 256"
        width={iconSize}
        height={iconSize}
        className="fill-current"
      >
        <path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm-8-80V80a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,172Z" />
      </svg>
      <span>E-Safety</span>
    </Link>
  );
};

export default Logo;