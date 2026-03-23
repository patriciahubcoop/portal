import svgPaths from "./svg-2m4deecs93";

function Frame3() {
  return (
    <div className="content-stretch flex flex-col gap-[14px] items-center leading-[normal] relative shrink-0 text-center w-[279px]">
      <p className="font-['Open_Sans:SemiBold',sans-serif] font-semibold relative shrink-0 text-[25px] text-black w-full" style={{ fontVariationSettings: "'wdth' 100" }}>
        Bem vindo
      </p>
      <p className="font-['Open_Sans:Regular',sans-serif] font-normal relative shrink-0 text-[#404c52] text-[17px] w-full" style={{ fontVariationSettings: "'wdth' 100" }}>
        Informe seus dados para continuar
      </p>
    </div>
  );
}

function VuesaxOutlineUser() {
  return (
    <div className="absolute contents inset-0" data-name="vuesax/outline/user">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20 20">
        <g id="user">
          <path d={svgPaths.p166bbb00} fill="var(--fill-0, #889499)" id="Vector" />
          <path d={svgPaths.p5d88c80} fill="var(--fill-0, #889499)" id="Vector_2" />
          <g id="Vector_3" opacity="0"></g>
        </g>
      </svg>
    </div>
  );
}

function VuesaxOutlineUser1() {
  return (
    <div className="relative shrink-0 size-[20px]" data-name="vuesax/outline/user">
      <VuesaxOutlineUser />
    </div>
  );
}

function Input() {
  return (
    <div className="bg-white h-[44px] min-h-[40px] relative rounded-[6px] shrink-0 w-full" data-name="Input">
      <div aria-hidden="true" className="absolute border border-[#c6ced1] border-solid inset-0 pointer-events-none rounded-[6px]" />
      <div className="flex flex-row items-center min-h-[inherit] size-full">
        <div className="content-stretch flex gap-[10px] items-center min-h-[inherit] p-[10px] relative size-full">
          <VuesaxOutlineUser1 />
        </div>
      </div>
    </div>
  );
}

function Input1() {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start relative rounded-[6px] shrink-0 w-full" data-name="Input">
      <p className="font-['Open_Sans:Regular',sans-serif] font-normal leading-[normal] relative shrink-0 text-[#404c52] text-[13px] w-full" style={{ fontVariationSettings: "'wdth' 100" }}>
        Usuário AD
      </p>
      <Input />
    </div>
  );
}

function VuesaxOutlineLock() {
  return (
    <div className="absolute contents inset-0" data-name="vuesax/outline/lock">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 20 20">
        <g id="lock">
          <path d={svgPaths.pc6feb00} fill="var(--fill-0, #889499)" id="Vector" />
          <path d={svgPaths.p2bd3c700} fill="var(--fill-0, #889499)" id="Vector_2" />
          <path d={svgPaths.p296e2900} fill="var(--fill-0, #889499)" id="Vector_3" />
          <g id="Vector_4" opacity="0"></g>
        </g>
      </svg>
    </div>
  );
}

function VuesaxOutlineLock1() {
  return (
    <div className="relative shrink-0 size-[20px]" data-name="vuesax/outline/lock">
      <VuesaxOutlineLock />
    </div>
  );
}

function Input2() {
  return (
    <div className="bg-white h-[44px] min-h-[40px] relative rounded-[6px] shrink-0 w-full" data-name="Input">
      <div aria-hidden="true" className="absolute border border-[#c6ced1] border-solid inset-0 pointer-events-none rounded-[6px]" />
      <div className="flex flex-row items-center min-h-[inherit] size-full">
        <div className="content-stretch flex gap-[10px] items-center min-h-[inherit] p-[10px] relative size-full">
          <VuesaxOutlineLock1 />
        </div>
      </div>
    </div>
  );
}

function Input3() {
  return (
    <div className="content-stretch flex flex-col gap-[4px] items-start relative rounded-[6px] shrink-0 w-full" data-name="Input">
      <p className="font-['Open_Sans:Regular',sans-serif] font-normal leading-[normal] relative shrink-0 text-[#404c52] text-[13px] w-full" style={{ fontVariationSettings: "'wdth' 100" }}>
        Senha
      </p>
      <Input2 />
    </div>
  );
}

function Frame() {
  return (
    <div className="content-stretch flex flex-col gap-[20px] items-start relative shrink-0 w-full">
      <Input1 />
      <Input3 />
    </div>
  );
}

function Button() {
  return (
    <div className="bg-[#a7b0b5] relative rounded-[6px] shrink-0 w-full" data-name="Button">
      <div className="flex flex-row items-center justify-center size-full">
        <div className="content-stretch flex gap-[10px] items-center justify-center px-[30px] py-[12px] relative w-full">
          <p className="font-['Open_Sans:Bold',sans-serif] font-bold leading-[normal] relative shrink-0 text-[15px] text-center text-nowrap text-white whitespace-pre" style={{ fontVariationSettings: "'wdth' 100" }}>
            Acessar
          </p>
        </div>
      </div>
    </div>
  );
}

function Frame1() {
  return (
    <div className="content-stretch flex flex-col gap-[45px] items-start relative shrink-0 w-full">
      <Frame />
      <Button />
    </div>
  );
}

function Frame4() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[66px] items-center left-[880px] top-[calc(50%-22px)] translate-y-[-50%] w-[329px]">
      <Frame3 />
      <Frame1 />
    </div>
  );
}

function Group() {
  return (
    <div className="absolute h-[45.819px] left-[42px] top-[52px] w-[157.313px]">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 158 46">
        <g id="Group 29">
          <path d={svgPaths.p6f18580} fill="var(--fill-0, white)" id="Vector" />
          <path d={svgPaths.pc470300} fill="var(--fill-0, white)" id="Vector_2" />
          <path d={svgPaths.p11736b00} fill="var(--fill-0, white)" id="Vector_3" />
          <path d={svgPaths.p103cb800} fill="var(--fill-0, white)" id="Vector_4" />
          <path d={svgPaths.p19325100} fill="var(--fill-0, white)" id="Vector_5" />
          <path d={svgPaths.p116ec00} fill="var(--fill-0, white)" id="Vector_6" />
          <path d={svgPaths.p4df8600} fill="var(--fill-0, white)" id="Vector_7" />
          <path d={svgPaths.p328ae280} fill="var(--fill-0, white)" id="Vector_8" />
          <g id="Group 283">
            <path clipRule="evenodd" d={svgPaths.p2cd5e680} fill="var(--fill-0, white)" fillRule="evenodd" id="Vector_9" />
            <path clipRule="evenodd" d={svgPaths.p202c22c0} fill="var(--fill-0, white)" fillRule="evenodd" id="Vector_10" />
            <path clipRule="evenodd" d={svgPaths.pbdc4800} fill="var(--fill-0, #FFCD00)" fillRule="evenodd" id="Vector_11" />
            <path clipRule="evenodd" d={svgPaths.p29c11f80} fill="var(--fill-0, white)" fillRule="evenodd" id="Vector_12" />
          </g>
        </g>
      </svg>
    </div>
  );
}

function Group1() {
  return (
    <div className="absolute h-[865px] left-[42px] top-[52px] w-[864.994px]">
      <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 865 865">
        <g id="Group 283" opacity="0.05">
          <path clipRule="evenodd" d={svgPaths.p20d05000} fill="var(--fill-0, black)" fillRule="evenodd" id="Vector" />
          <path clipRule="evenodd" d={svgPaths.p2694b880} fill="var(--fill-0, black)" fillRule="evenodd" id="Vector_2" />
          <path clipRule="evenodd" d={svgPaths.p37938500} fill="var(--fill-0, black)" fillRule="evenodd" id="Vector_3" />
          <path clipRule="evenodd" d={svgPaths.p21917b00} fill="var(--fill-0, black)" fillRule="evenodd" id="Vector_4" />
        </g>
      </svg>
    </div>
  );
}

function Frame2() {
  return (
    <div className="absolute bg-[#009a44] h-[942px] left-[20px] overflow-clip rounded-[24px] top-1/2 translate-y-[-50%] w-[577px]">
      <Group />
      <Group1 />
    </div>
  );
}

export default function Login() {
  return (
    <div className="bg-white overflow-clip relative rounded-[30px] size-full" data-name="Login">
      <Frame4 />
      <Frame2 />
    </div>
  );
}