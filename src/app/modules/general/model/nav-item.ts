export class NavItem {
  displayName: string = '';
  isDropDown: boolean = false;
  link: string = '';
  isActive?: boolean = false;
  dropndownElements: NavItem[] | null = null;
}
