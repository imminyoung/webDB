const menusByRole = {
  'admin': [
    { name: 'Dashboard', href: '#', icon: 'bx bxs-grid-alt', submenu: [] },
    {
      name: 'Category', href: '#', icon: 'bx bx-collection',
      submenu: [
        { name: '전자제품', href: '#' },
        { name: '의류', href: '#' },
        { name: '식품', href: '#' }
      ]
    },
    {
      name: 'Board', href: '#', icon: 'bx bx-bookmark',
      submenu: [
        { name: '공지사항', href: '#' },
        { name: '자유게시판', href: '#' }
      ]
    },
    { name: 'Purchase List', href: '#', icon: 'bx bx-list-ul', submenu: [] },
    { name: 'Cart', href: '#', icon: 'bx bx-shopping-bag', submenu: [] },
    {
      name: 'DB Admin', href: '#', icon: 'bx bx-data',
      submenu: [
        { name: '사용자 관리', href: '#' },
        { name: '상품 관리', href: '#' }
      ]
    },

  ],
  'ceo': [
    { name: 'Dashboard', href: '#', icon: 'bx bxs-grid-alt', submenu: [] },
    {
      name: 'Category', href: '#', icon: 'bx bx-collection',
      submenu: [
        { name: '전자제품', href: '#' },
        { name: '의류', href: '#' },
        { name: '식품', href: '#' }
      ]
    },
    {
      name: 'Board', href: '#', icon: 'bx bx-bookmark',
      submenu: [
        { name: '공지사항', href: '#' },
        { name: '자유게시판', href: '#' }
      ]
    },
    { name: 'Purchase List', href: '#', icon: 'bx bx-list-ul', submenu: [] },
    { name: 'Cart', href: '#', icon: 'bx bx-shopping-bag', submenu: [] },
    { name: 'Analytic', href: '#', icon: 'bx bx-pie-chart-alt', submenu: [] },
    {
      name: 'Setting', href: '#', icon: 'bx bx-cog',
      submenu: [
        { name: '프로필 설정', href: '#' },
        { name: '알림 설정', href: '#' }
      ]
    }
  ],
  'customer': [
    { name: 'Dashboard', href: '#', icon: 'bx bxs-grid-alt', submenu: [] },
    {
      name: 'Category', href: '#', icon: 'bx bx-collection',
      submenu: [
        { name: '전자제품', href: '#' },
        { name: '의류', href: '#' },
        { name: '식품', href: '#' }
      ]
    },
    {
      name: 'Board', href: '#', icon: 'bx bx-bookmark',
      submenu: [
        { name: '공지사항', href: '#' },
        { name: '자유게시판', href: '#' }
      ]
    },
    { name: 'Purchase List', href: '#', icon: 'bx bx-list-ul', submenu: [] },
    { name: 'Cart', href: '#', icon: 'bx bx-shopping-bag', submenu: [] },
    {
      name: 'Setting', href: '#', icon: 'bx bx-cog',
      submenu: [
        { name: '프로필 설정', href: '#' }
      ]
    }
  ],
  'guest': [
    { name: 'Dashboard', href: '#', icon: 'bx bxs-grid-alt', submenu: [] },
    {
      name: 'Category', href: '#', icon: 'bx bx-collection',
      submenu: [
        { name: '전자제품', href: '#' },
        { name: '의류', href: '#' },
        { name: '식품', href: '#' }
      ]
    },
    {
      name: 'Board', href: '#', icon: 'bx bx-bookmark',
      submenu: [
        { name: '공지사항', href: '#' },
        { name: '자유게시판', href: '#' }
      ]
    },
    {
      name: 'Setting', href: '#', icon: 'bx bx-cog',
      submenu: [
        { name: '프로필 설정', href: '#' }
      ]
    }
  ]
};

module.exports = {
  getMenuByRole: (role = 'guest') => menusByRole[role] || menusByRole['guest']
};
