import { UserMenu } from "./user-menu";

export const Header = () => {
  return (
    <header className="h-16 flex items-center border-b justify-between px-4 sm:px-6 md:px-8 lg:px-12">
      <div className="font-semibold text-2xl">Nuxus</div>
      <UserMenu />
    </header>
  );
};
