export default function Container() {
  return (
    <div className="relative size-full" data-name="Container">
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex gap-[8px] items-center pb-0 pl-[12px] pr-0 pt-[16px] relative size-full text-nowrap text-right whitespace-pre">
          <p className="font-['Open_Sans:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#364153] text-[14px]" style={{ fontVariationSettings: "'wdth' 100" }}>
            Última atualização:
          </p>
          <p className="font-['Open_Sans:Regular',sans-serif] font-normal leading-[16px] relative shrink-0 text-[#6a7282] text-[12px]" style={{ fontVariationSettings: "'wdth' 100" }}>
            17/11/2025 16:30:00
          </p>
        </div>
      </div>
    </div>
  );
}