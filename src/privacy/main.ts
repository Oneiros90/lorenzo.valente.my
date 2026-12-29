import '@fontsource-variable/space-grotesk/wght.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import { mount } from 'svelte';
import { applyAccent, applyTheme, getInitialAccent, getInitialTheme } from '../site/lib/theme';
import '../site/styles/tokens.css';
import '../site/styles/site.css';
import Privacy from './Privacy.svelte';

applyTheme(getInitialTheme());
applyAccent(getInitialAccent());
mount(Privacy, { target: document.getElementById('app')! });
