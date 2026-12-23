<template>

    <div class="header-container">
        <header class="header">
            <nav class="nav-links">
                <router-link class="menu-item" :to="{ name: 'Details', params: { id: route.params.id } }">
                    <span>Principal</span>
                </router-link>

                <router-link class="menu-item" :to="{ name: 'classTasks', params: { id: route.params.id } }">
                    <span>Tareas</span>
                </router-link>

                <router-link class="menu-item" :to="{ name: 'classMembers', params: { id: route.params.id } }">
                    <span>Integrantes</span>
                </router-link>
            </nav>
        </header>
    </div>

</template>

<script setup>
import { useRoute } from 'vue-router';

const route = useRoute();


</script>

<style scoped>
.header-container {
    padding: 20px 16px 0;
}

.header {
    max-width: 720px;
    margin: 0 auto;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    box-shadow: 0 4px 16px rgba(30, 58, 138, 0.06);
    padding: 8px 16px;
}

.nav-links {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 8px 28px;
}

.menu-item {
    position: relative;
    padding: 10px 18px;
    border-radius: 10px;
    color: #475569;
    text-decoration: none;
    font-weight: 600;
    font-size: 0.95rem;
    cursor: pointer;
    transition: color 0.2s ease, background-color 0.2s ease;
}

.menu-item::after {
    content: "";
    position: absolute;
    left: 18px;
    right: 18px;
    bottom: 4px;
    height: 3px;
    border-radius: 999px;
    background: #fbbf24;
    transform: scaleX(0);
    transform-origin: center;
    transition: transform 0.22s ease;
}

.menu-item:hover,
.menu-item.router-link-exact-active {
    color: #1e3a8a;
    background: #eff6ff;
}

.menu-item:hover::after,
.menu-item.router-link-exact-active::after {
    transform: scaleX(1);
}

@media (max-width: 600px) {
    .header-container {
        padding: 12px 10px 0;
    }

    .header {
        padding: 6px 8px;
    }

    .nav-links {
        gap: 6px;
    }

    .menu-item {
        flex: 1 1 auto;
        text-align: center;
        padding: 10px 12px;
        font-size: 0.9rem;
    }
}
</style>