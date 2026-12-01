
import { supabase } from './supabase.js';

const styles = document.createElement('style');

styles.textContent = `
    .vshra-account-bar {
        display: flex;
        justify-content: flex-end;
        align-items: center;
        padding: 10px 20px;
        background: #111111;
        border-bottom: 1px solid #333333;
    }

    .vshra-account {
        position: relative;
        z-index: 1000;
    }

    .vshra-account-button {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        background: #202020;
        color: #D4FF00;
        border: 1px solid #D4FF00;
        border-radius: 5px;
        padding: 9px 14px;
        font-size: 14px;
        font-weight: bold;
        text-decoration: none;
        cursor: pointer;
    }

    .vshra-account-button:hover {
        background: #D4FF00;
        color: #111111;
    }

    .vshra-account-icon {
        width: 25px;
        height: 25px;
    }

    .vshra-account-menu {
        position: absolute;
        right: 0;
        top: calc(100% + 8px);
        width: 220px;
        background: #191919;
        border: 1px solid #444444;
        border-top: 3px solid #D4FF00;
        border-radius: 5px;
        box-shadow: 0 8px 20px rgba(0,0,0,0.5);
        overflow: hidden;
    }

    .vshra-account-menu[hidden] {
        display: none;
    }

    .vshra-account-heading {
        padding: 15px;
        color: #D4FF00;
        font-weight: bold;
        border-bottom: 1px solid #333333;
        overflow-wrap: anywhere;
    }

    .vshra-account-menu a,
    .vshra-account-menu button {
        display: block;
        width: 100%;
        box-sizing: border-box;
        padding: 14px 15px;
        background: transparent;
        border: none;
        color: #FFFFFF;
        text-decoration: none;
        text-align: left;
        font-size: 14px;
        cursor: pointer;
    }

    .vshra-account-menu a:hover,
    .vshra-account-menu button:hover {
        background: #292929;
        color: #D4FF00;
    }

    .vshra-account-menu .account-logout {
        color: #FF5555;
        border-top: 1px solid #333333;
    }

    @media (max-width: 600px) {
        .vshra-account-bar {
            padding: 8px 12px;
        }
    }
`;

document.head.appendChild(styles);

const accountBar = document.createElement('div');

accountBar.className = 'vshra-account-bar';

accountBar.innerHTML = `
    <div class="vshra-account" id="vshra-account">
        <a href="login.html"
           class="vshra-account-button">
            LOGIN
        </a>
    </div>
`;

document.body.prepend(accountBar);

const account = document.getElementById('vshra-account');

function renderAccount(user) {

    if (!user) {

        account.innerHTML = `
            <a href="login.html"
               class="vshra-account-button">
                LOGIN
            </a>
        `;

        return;
    }

    account.innerHTML = `
        <button class="vshra-account-button"
                id="account-toggle"
                aria-label="Open profile menu"
                aria-expanded="false">

            <svg class="vshra-account-icon"
                 viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="1.8">

                <circle cx="12" cy="12" r="10"/>
                <circle cx="12" cy="9" r="3"/>
                <path d="M5 20c0-7 14-7 14 0"/>

            </svg>

            <span>▼</span>

        </button>

        <div class="vshra-account-menu"
             id="account-menu" hidden>

            <div class="vshra-account-heading"
                 id="account-name">
                VSHRA Member
            </div>

            <a href="profile.html">
                My Profile
            </a>

            <button class="account-logout"
                    id="account-logout">
                Log Out
            </button>

        </div>
    `;

    document.getElementById('account-name')
        .textContent =
            user.user_metadata?.display_name ||
            'VSHRA Member';

    const toggle = document.getElementById('account-toggle');
    const menu = document.getElementById('account-menu');

    toggle.addEventListener('click', () => {

        menu.hidden = !menu.hidden;

        toggle.setAttribute(
            'aria-expanded',
            String(!menu.hidden)
        );

    });

    document.getElementById('account-logout')
        .addEventListener('click', async () => {

            const { error } = await supabase.auth.signOut();

            if (error) {
                alert(error.message);
                return;
            }

            window.location.href = 'index.html';

        });

}

function closeMenu() {

    const menu = document.getElementById('account-menu');
    const toggle = document.getElementById('account-toggle');

    if (menu && toggle) {

        menu.hidden = true;
        toggle.setAttribute('aria-expanded', 'false');

    }

}

document.addEventListener('click', (event) => {

    if (!account.contains(event.target)) {
        closeMenu();
    }

});

document.addEventListener('keydown', (event) => {

    if (event.key === 'Escape') {
        closeMenu();
    }

});

supabase.auth.onAuthStateChange((event, session) => {

    renderAccount(session?.user || null);

});
