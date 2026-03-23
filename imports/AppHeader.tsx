import svgPaths from "./svg-0j0njanstk";

function Display() {
  return (
    <div className="content-stretch flex items-center justify-center relative shrink-0" data-name="Display">
      <div className="flex flex-col font-['Parkinsans:Bold',sans-serif] justify-center leading-[0] not-italic relative shrink-0 text-[#364153] text-[32px] text-nowrap">
        <p className="leading-[36px]">Faturas</p>
      </div>
    </div>
  );
}

function Paragraph() {
  return (
    <div className="content-stretch flex items-center justify-center relative shrink-0" data-name="Paragraph">
      <p className="font-['Raleway:Medium',sans-serif] font-medium leading-[24px] relative shrink-0 text-[#6a7282] text-[16px] text-nowrap">Controle de faturas, limites e gestão de ciclos de faturamento</p>
    </div>
  );
}

function Container() {
  return (
    <div className="basis-0 grow h-[68px] min-h-px min-w-px relative shrink-0" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[4px] items-start relative size-full">
        <Display />
        <Paragraph />
      </div>
    </div>
  );
}

function Text() {
  return (
    <div className="h-[20px] relative shrink-0 w-[19.047px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="absolute font-['Raleway:Regular',sans-serif] font-normal leading-[20px] left-0 text-[#4a5565] text-[14px] text-nowrap top-0">PH</p>
      </div>
    </div>
  );
}

function Avatar() {
  return (
    <div className="bg-[#d1d5dc] content-stretch flex items-center justify-center pl-0 pr-[0.016px] py-0 relative rounded-[3.35544e+07px] shrink-0 size-[40px]" data-name="Avatar">
      <Text />
    </div>
  );
}

function Paragraph1() {
  return (
    <div className="content-stretch flex items-center justify-center relative shrink-0" data-name="Paragraph">
      <p className="font-['Raleway:Bold',sans-serif] font-bold leading-[24px] relative shrink-0 text-[#364153] text-[16px] text-nowrap">Patrícia Holanda</p>
    </div>
  );
}

function Paragraph2() {
  return (
    <div className="content-stretch flex items-center justify-center relative shrink-0" data-name="Paragraph">
      <p className="font-['Raleway:Regular',sans-serif] font-normal leading-[20px] relative shrink-0 text-[#6a7282] text-[14px] text-nowrap">Central</p>
    </div>
  );
}

function Dados() {
  return (
    <div className="content-stretch flex flex-col h-[44px] items-start relative shrink-0" data-name="Dados">
      <Paragraph1 />
      <Paragraph2 />
    </div>
  );
}

function Frame() {
  return (
    <div className="content-stretch flex gap-[12px] items-center relative shrink-0">
      <Avatar />
      <Dados />
    </div>
  );
}

function Icon() {
  return (
    <div className="h-[18px] overflow-clip relative shrink-0 w-full" data-name="Icon">
      <div className="absolute inset-[29.17%_12.5%_29.17%_66.67%]" data-name="Vector">
        <div className="absolute inset-[-10%_-20%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 5.25 9">
            <path d="M0.75 8.25L4.5 4.5L0.75 0.75" id="Vector" stroke="var(--stroke-0, #4B4B4B)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
          </svg>
        </div>
      </div>
      <div className="absolute bottom-1/2 left-[37.5%] right-[12.5%] top-1/2" data-name="Vector">
        <div className="absolute inset-[-0.75px_-8.33%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 10.5 1.5">
            <path d="M9.75 0.75H0.75" id="Vector" stroke="var(--stroke-0, #4B4B4B)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
          </svg>
        </div>
      </div>
      <div className="absolute inset-[12.5%_62.5%_12.5%_12.5%]" data-name="Vector">
        <div className="absolute inset-[-5.56%_-16.67%]">
          <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 6 15">
            <path d={svgPaths.p14423c80} id="Vector" stroke="var(--stroke-0, #4B4B4B)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function Container1() {
  return (
    <div className="content-stretch flex flex-col items-start relative shrink-0 size-[18px]" data-name="Container">
      <Icon />
    </div>
  );
}

function Text1() {
  return (
    <div className="h-[24px] relative shrink-0 w-[27.547px]" data-name="Text">
      <p className="absolute font-['Raleway:Medium',sans-serif] font-medium leading-[24px] left-[14.5px] text-[#4b4b4b] text-[14px] text-center text-nowrap top-[-1px] translate-x-[-50%]">Sair</p>
    </div>
  );
}

function Button() {
  return (
    <div className="content-stretch flex gap-[8px] items-center justify-end opacity-90 p-[8px] relative rounded-[10px] shrink-0" data-name="Button">
      <Container1 />
      <Text1 />
    </div>
  );
}

function User() {
  return (
    <div className="content-stretch flex items-center justify-between relative shrink-0 w-full" data-name="User">
      <Frame />
      <Button />
    </div>
  );
}

function Paragraph3() {
  return (
    <div className="content-stretch flex items-center justify-center relative shrink-0" data-name="Paragraph">
      <p className="font-['Raleway:SemiBold',sans-serif] font-semibold leading-[20px] relative shrink-0 text-[#101828] text-[12px] text-nowrap">Última atualização:</p>
    </div>
  );
}

function Paragraph4() {
  return (
    <div className="content-stretch flex font-['Raleway:Regular',sans-serif] font-normal gap-[8px] items-center justify-center leading-[16px] relative shrink-0 text-[#67696d] text-[12px] text-nowrap" data-name="Paragraph">
      <p className="relative shrink-0">{`11/12/2025 `}</p>
      <p className="relative shrink-0">14:23:15</p>
    </div>
  );
}

function AcessData() {
  return (
    <div className="relative shrink-0 w-full" data-name="Acess Data">
      <div aria-hidden="true" className="absolute border-[#e8edf2] border-[1px_0px_0px] border-solid inset-0 pointer-events-none" />
      <div className="flex flex-row items-center justify-end size-full">
        <div className="content-stretch flex gap-[4px] items-center justify-end pb-0 pl-[52px] pr-[8px] pt-[8px] relative w-full">
          <Paragraph3 />
          <Paragraph4 />
        </div>
      </div>
    </div>
  );
}

function AcessInfo() {
  return (
    <div className="relative shrink-0" data-name="Acess Info">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col gap-[8px] items-start relative">
        <User />
        <AcessData />
      </div>
    </div>
  );
}

export default function AppHeader() {
  return (
    <div className="bg-[#f5f7fa] relative size-full" data-name="App - Header">
      <div className="flex flex-row justify-center size-full">
        <div className="content-stretch flex gap-[12px] items-start justify-center pb-[24px] pt-[40px] px-[40px] relative size-full">
          <Container />
          <AcessInfo />
        </div>
      </div>
    </div>
  );
}