import React from 'react';
import { Settings, Sprout, BookOpen, FolderOpen, Star } from 'lucide-react';

export const TitleScreen: React.FC<{
  onStartGame: () => void;
}> = ({ onStartGame }) => (
  <div className="relative h-full w-full overflow-hidden bg-black">
    {/* 실제 배경 이미지 */}
    <img
      src="/assets/opening/title-background.png"
      alt="미러링 타이틀 배경"
      className="absolute inset-0 h-full w-full object-cover object-center"
      onError={(event) => {
        console.error(
          '타이틀 배경 이미지 로딩 실패:',
          event.currentTarget.src,
        );
      }}
    />

    {/* 왼쪽 글자 영역을 위한 그라데이션 */}
    <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/5" />

    {/* 화면 가장자리의 낡은 필름 효과 */}
    <div className="pointer-events-none absolute inset-3 border border-[#d6cbb4]/25" />

    {/* 왼쪽 타이틀 및 메뉴 */}
    <section
      className="
        absolute
        bottom-[9%]
        left-[7%]
        top-[8%]
        z-20
        flex
        w-[34%]
        min-w-[320px]
        max-w-[470px]
        flex-col
        justify-center
      "
    >
      <header className="mb-9 text-[#e7decb]">
        <h1
          className="
            font-serif
            text-6xl
            font-bold
            leading-none
            tracking-[0.15em]
            drop-shadow-[0_4px_8px_rgba(0,0,0,0.9)]
            md:text-7xl
            xl:text-8xl
          "
        >
          미러링
        </h1>

        <p className="mt-4 font-serif text-xl tracking-wide text-[#cfc4ae]">
          (Mirroring)
        </p>

        <div className="my-5 h-px w-full bg-[#d3c6aa]/50" />

        <p className="font-serif text-lg leading-relaxed tracking-wide text-[#ded4c0] xl:text-xl">
          당신이 기억하는 사랑은,
          <br />
          진짜였을까?
        </p>
      </header>

      <nav
        className="flex w-full flex-col gap-3"
        aria-label="메인 메뉴"
      >
        <TitleMenuButton
          label="새 게임"
          icon={<Sprout size={27} strokeWidth={2.2} />}
          onClick={onStartGame}
        />

        <TitleMenuButton
          label="이어하기"
          icon={<BookOpen size={27} strokeWidth={2.2} />}
          disabled
        />

        <TitleMenuButton
          label="불러오기"
          icon={<FolderOpen size={27} strokeWidth={2.2} />}
          disabled
        />

        <TitleMenuButton
          label="설정"
          icon={<Settings size={27} strokeWidth={2.2} />}
        />

        <TitleMenuButton
          label="크레딧"
          icon={<Star size={27} strokeWidth={2.2} />}
        />
      </nav>
    </section>

    <footer
      className="
        absolute
        bottom-4
        left-1/2
        z-20
        -translate-x-1/2
        whitespace-nowrap
        text-[10px]
        tracking-[0.2em]
        text-[#9d9485]
      "
    >
      © 2026 MIRRORING. ALL RIGHTS RESERVED.
    </footer>
  </div>
);

interface TitleMenuButtonProps {
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

const TitleMenuButton: React.FC<TitleMenuButtonProps> = ({
  label,
  icon,
  onClick,
  disabled = false,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="
      title-paper-button
      group
      flex
      min-h-[58px]
      w-full
      items-center
      gap-5
      px-7
      text-left
      font-serif
      text-xl
      font-bold
      tracking-wide
      text-[#211c17]
      transition
      duration-200
      hover:-translate-y-0.5
      hover:brightness-110
      active:translate-y-0
      disabled:cursor-not-allowed
      disabled:opacity-45
    "
  >
    <span className="flex w-8 items-center justify-center">
      {icon}
    </span>

    <span>{label}</span>
  </button>
);
