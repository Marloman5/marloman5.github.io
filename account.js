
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
        --account-accent: #D4FF00;
    }

    .vshra-account.founder {
        --account-accent: #D6B568;
    }

    .vshra-account-button {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        background: #202020;
        color: var(--account-accent);
        border: 1px solid var(--account-accent);
        border-radius: 5px;
        padding: 9px 14px;
        font-size: 14px;
        font-weight: bold;
        text-decoration: none;
        cursor: pointer;
    }

    .vshra-account-button:hover {
        background: var(--account-accent);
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
        width: 240px;
        background: #191919;
        border: 1px solid #444444;
        border-top: 3px solid var(--account-accent);
        border-radius: 5px;
        box-shadow: 0 8px 20px rgba(0,0,0,0.5);
        overflow: hidden;
    }

    .vshra-account-menu[hidden] {
        display: none;
    }

    .vshra-account-heading {
        padding: 15px;
        border-bottom: 1px solid #333333;
        overflow-wrap: anywhere;
    }

    .vshra-account-name {
        color: var(--account-accent);
        font-size: 17px;
        font-weight: bold;
    }

    .vshra-account-role {
        color: #AAAAAA;
        font-size: 11px;
        margin-top: 5px;
        letter-spacing: 1px;
        text-transform: uppercase;
    }

    .founder .vshra-account-role {
        color: #D6B568;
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
        color: var(--account-accent);
    }

    .vshra-account-menu .account-admin {
        color: var(--account-accent);
        font-weight: bold;
        border-top: 1px solid #333333;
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

const account =
    document.getElementById('vshra-account');

let renderVersion = 0;

async function renderAccount(user) {

    const version = ++renderVersion;

    account.classList.remove('founder');

    if (!user) {

        account.innerHTML = `
            <a href="login.html"
               class="vshra-account-button">
                LOGIN
            </a>
        `;

        return;
    }

    const [
        profileResult,
        adminResult,
        founderResult
    ] = await Promise.all([

        supabase
            .from('profiles')
            .select('display_name')
            .eq('id', user.id)
            .maybeSingle(),

        supabase.rpc('is_admin'),

        supabase.rpc('is_founder')

    ]);

    if (version !== renderVersion) {
        return;
    }

    const isAdmin =
        !adminResult.error &&
        adminResult.data === true;

    const isFounder =
        !founderResult.error &&
        founderResult.data === true;

    const displayName =
        profileResult.data?.display_name ||
        user.user_metadata?.display_name ||
        'VSHRA Member';

    let role = 'VSHRA Member';

    if (isAdmin) {
        role = 'Administrator';
    }

    if (isFounder) {
        role = 'Owner & Creator';
        account.classList.add('founder');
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

            <div class="vshra-account-heading">

                <div class="vshra-account-name"
                     id="account-name">
                </div>

                <div class="vshra-account-role"
                     id="account-role">
                </div>

            </div>

            <a href="profile.html">
                My Profile
            </a>

            ${isAdmin ? `
                <a href="admin.html"
                   class="account-admin">
                    Administration
                </a>
            ` : ''}

            <button class="account-logout"
                    id="account-logout">
                Log Out
            </button>

        </div>
    `;

    document.getElementById('account-name')
        .textContent =
            (isFounder ? '♛ ' : '') + displayName;

    document.getElementById('account-role')
        .textContent = role;

    const toggle =
        document.getElementById('account-toggle');

    const menu =
        document.getElementById('account-menu');

    toggle.addEventListener('click', () => {

        menu.hidden = !menu.hidden;

        toggle.setAttribute(
            'aria-expanded',
            String(!menu.hidden)
        );

    });

    document.getElementById('account-logout')
        .addEventListener('click', async () => {

            const { error } =
                await supabase.auth.signOut();

            if (error) {
                alert(error.message);
                return;
            }

            window.location.href = 'index.html';

        });

}

function closeMenu() {

    const menu =
        document.getElementById('account-menu');

    const toggle =
        document.getElementById('account-toggle');

    if (menu && toggle) {

        menu.hidden = true;

        toggle.setAttribute(
            'aria-expanded',
            'false'
        );

    }

}

document.addEventListener('click', event => {

    if (!account.contains(event.target)) {
        closeMenu();
    }

});

document.addEventListener('keydown', event => {

    if (event.key === 'Escape') {
        closeMenu();
    }

});

supabase.auth.onAuthStateChange((event, session) => {

    const user = session?.user || null;

    setTimeout(() => {

        renderAccount(user).catch(error => {
            console.error('Account menu error:', error);
        });

    }, 0);

});
