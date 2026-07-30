declare module "simple-icons/icons.json" {
  type DuplicateAlias = {
    title: string;
  };

  type IconAliases = {
    aka?: string[];
    dup?: DuplicateAlias[];
    loc?: Record<string, string>;
    old?: string[];
  };

  type IconData = {
    title: string;
    slug: string;
    hex: string;
    aliases?: IconAliases;
  };

  const icons: IconData[];

  export default icons;
}
