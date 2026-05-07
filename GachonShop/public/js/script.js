const btn = document.querySelector('#btn');
const sidebar = document.querySelector('.sidebar');
const homeSection = document.querySelector('.home-section');

btn.onclick = function () {
  sidebar.classList.toggle('close');
};

// 메인 콘텐츠 영역의 메뉴 아이콘도 사이드바 토글
const menuIcon = document.querySelector('.home-content i');
if (menuIcon) {
  menuIcon.onclick = function () {
    sidebar.classList.toggle('close');
  };
}

// 서브메뉴 화살표 토글
const arrows = document.querySelectorAll('.arrow');
arrows.forEach(function (arrow) {
  arrow.addEventListener('click', function () {
    const parentLi = this.closest('li');
    parentLi.classList.toggle('showMenu');
  });
});
