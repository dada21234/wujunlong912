/* 登录 / 注册：表单校验、模拟登录、密码可见切换 */
(function () {
  'use strict';
  const Sang = window.Sang;
  const rememberKey = 'sang_remember_account';

  const el = {
    tabs: Sang.$$('.sang_login__tab'),
    panes: {
      login: Sang.$('#sang_pane_login'),
      register: Sang.$('#sang_pane_register')
    },
    loginForm: Sang.$('#sang_login_form'),
    account: Sang.$('#sang_login_account'),
    password: Sang.$('#sang_login_password'),
    loginError: Sang.$('#sang_login_error'),
    remember: Sang.$('#sang_remember'),
    registerForm: Sang.$('#sang_register_form'),
    regNickname: Sang.$('#sang_reg_nickname'),
    regAccount: Sang.$('#sang_reg_account'),
    regPassword: Sang.$('#sang_reg_password'),
    regConfirm: Sang.$('#sang_reg_confirm'),
    regError: Sang.$('#sang_reg_error'),
    agree: Sang.$('#sang_agree')
  };

  const remembered = Sang.storage.get(rememberKey, '');
  if (remembered) {
    el.account.value = remembered;
    el.remember.checked = true;
  }

  el.tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.authTab;
      el.tabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle('sang_is_active', active);
        item.setAttribute('aria-selected', String(active));
      });
      Object.keys(el.panes).forEach((key) => {
        el.panes[key].classList.toggle('sang_is_active', key === target);
      });
      el.loginError.textContent = '';
      el.regError.textContent = '';
    });
  });

  Sang.$$('[data-eye]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.eye);
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-label', show ? '隐藏密码' : '显示密码');
      btn.style.color = show ? 'var(--sang_primary)' : '';
    });
  });

  Sang.$('#sang_forgot').addEventListener('click', () => {
    Sang.toast('演示站点暂不支持找回，试试 2026001 / 123456', 'warn');
  });

  el.loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const account = el.account.value.trim();
    const password = el.password.value;

    if (account.length < 4) {
      el.loginError.textContent = '请输入正确的手机号或学号（至少 4 位）';
      el.account.focus();
      return;
    }
    if (password.length < 6) {
      el.loginError.textContent = '密码至少需要 6 位字符';
      el.password.focus();
      return;
    }
    el.loginError.textContent = '';

    const user = Sang.getUser();
    if (account === '2026001' && password !== '123456') {
      el.loginError.textContent = '演示账号密码为 123456，请重新输入';
      return;
    }

    if (el.remember.checked) Sang.storage.set(rememberKey, account);
    else Sang.storage.remove(rememberKey);

    Sang.saveUser({ nickname: user.nickname, avatar: user.avatar });
    Sang.toast('登录成功，正在进入个人中心');
    setTimeout(() => { window.location.href = 'mine.html'; }, 700);
  });

  el.registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nickname = el.regNickname.value.trim();
    const account = el.regAccount.value.trim();
    const password = el.regPassword.value;
    const confirm = el.regConfirm.value;

    if (nickname.length < 2 || nickname.length > 12) {
      el.regError.textContent = '昵称需要 2-12 个字符';
      el.regNickname.focus();
      return;
    }
    if (account.length < 5) {
      el.regError.textContent = '请输入有效的手机号或邮箱';
      el.regAccount.focus();
      return;
    }
    if (password.length < 6) {
      el.regError.textContent = '密码至少需要 6 位字符';
      el.regPassword.focus();
      return;
    }
    if (password !== confirm) {
      el.regError.textContent = '两次输入的密码不一致';
      el.regConfirm.focus();
      return;
    }
    if (!el.agree.checked) {
      el.regError.textContent = '请先阅读并同意《用户协议》';
      return;
    }
    el.regError.textContent = '';

    Sang.saveUser({ nickname: nickname });
    Sang.toast('注册成功，欢迎加入腾讯动漫');
    setTimeout(() => { window.location.href = 'mine.html'; }, 800);
  });
})();
