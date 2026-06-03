const menusByRole = {
  // MNG(관리자) → DB Admin 메뉴
  'admin': [
    { name: 'Dashboard', href: '/', icon: 'bx bxs-grid-alt', submenu: [] },
    { name: 'Category', href: '#', icon: 'bx bx-collection', submenu: [] },
    { name: 'Board',    href: '#', icon: 'bx bx-bookmark',   submenu: [] },
    {
      name: 'DB Admin', href: '#', icon: 'bx bx-data',
      submenu: [
        { name: 'Table Manage', href: '/table' },
        { name: '코드 관리',    href: '/code' },
        { name: '상품 관리',    href: '/product' },
        { name: '사용자 관리',  href: '/person/view' },
        { name: '게시판 관리',  href: '/board/type/view' },
        { name: 'Cart 관리',    href: '/cartview' },
        { name: 'Purchase 관리', href: '/purchaseview' }
      ]
    },
    {
      name: 'Setting', href: '#', icon: 'bx bx-cog',
      submenu: [
        { name: '프로필 설정', href: '#' },
        { name: '알림 설정',   href: '#' }
      ]
    }
  ],
  // CEO(경영진) → Analytic 메뉴
  'ceo': [
    { name: 'Dashboard',     href: '/',              icon: 'bx bxs-grid-alt',       submenu: [] },
    { name: 'Category',      href: '#',              icon: 'bx bx-collection',      submenu: [] },
    { name: 'Board',         href: '#',              icon: 'bx bx-bookmark',        submenu: [] },
    { name: 'Purchase List', href: '/purchase',      icon: 'bx bx-list-ul',         submenu: [] },
    { name: 'Cart',          href: '/purchase/cart', icon: 'bx bx-shopping-bag',    submenu: [] },
    { name: 'Analytic',      href: '/anal/customer', icon: 'bx bx-pie-chart-alt',   submenu: [] },
    {
      name: 'Setting', href: '#', icon: 'bx bx-cog',
      submenu: [
        { name: '프로필 설정', href: '#' },
        { name: '알림 설정',   href: '#' }
      ]
    }
  ],
  // CST(고객) → Purchase List, Cart 메뉴
  'customer': [
    { name: 'Dashboard',     href: '/',              icon: 'bx bxs-grid-alt',    submenu: [] },
    { name: 'Category',      href: '#',              icon: 'bx bx-collection',   submenu: [] },
    { name: 'Board',         href: '#',              icon: 'bx bx-bookmark',     submenu: [] },
    { name: 'Purchase List', href: '/purchase',      icon: 'bx bx-list-ul',      submenu: [] },
    { name: 'Cart',          href: '/purchase/cart', icon: 'bx bx-shopping-bag', submenu: [] },
    {
      name: 'Setting', href: '#', icon: 'bx bx-cog',
      submenu: [{ name: '프로필 설정', href: '#' }]
    }
  ],
  // 로그인 전 → Setting에서 회원가입만 노출
  'guest': [
    { name: 'Dashboard', href: '/', icon: 'bx bxs-grid-alt', submenu: [] },
    { name: 'Category',  href: '#', icon: 'bx bx-collection', submenu: [] },
    { name: 'Board',     href: '#', icon: 'bx bx-bookmark',   submenu: [] },
    {
      name: 'Setting', href: '#', icon: 'bx bx-cog',
      submenu: [{ name: '회원가입', href: '/auth/signup' }]
    }
  ]
};

module.exports = {
  getMenuByRole: (role = 'guest') => menusByRole[role] || menusByRole['guest']
};
