from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from apps.game.models import Character, Skin, Stage
from apps.progression.models import Achievement, AchievementCategory, DailyMission
from apps.leaderboard.models import Season
from django.utils import timezone
from datetime import timedelta

class Command(BaseCommand):
    help = 'Seeds initial characters, skins, stages, achievements, and daily missions for Battle Arena'

    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE('Seeding Battle Arena Game Data...'))

        # 1. Characters
        char_data = [
            {
                'code': 'ignis',
                'name': 'Ignis',
                'title': 'The Blaze Striker',
                'archetype': 'Rushdown Martial Artist',
                'difficulty': 'Easy',
                'description': 'A fiery hand-to-hand martial artist specializing in rapid high-pressure combinations and explosive dragon uppercuts.',
                'lore': 'Trained in the sacred Volcano monasteries, Ignis channels inner ki into searing plasma fists. In the arena, his blitzkrieg offense overwhelms opponents before they can catch their breath.',
                'stat_health': 8,
                'stat_speed': 9,
                'stat_power': 7,
                'stat_defense': 6,
                'stat_reach': 5,
                'stat_super': 8,
                'light_attack_name': 'Flame Jab',
                'heavy_attack_name': 'Inferno Roundhouse',
                'special1_name': 'Dragon Uppercut (Shoryu-Ki)',
                'special1_desc': 'An invincible rising flame strike that counters airborne opponents and launches them upward.',
                'special2_name': 'Solar Flare Burst',
                'special2_desc': 'Shoots a rapid plasma fireball projectile across the ground to pressure at range.',
                'super_name': 'Cataclysm: Nova Meteor Kick',
                'super_desc': 'A blazing cinematic combo culminating in a colossal skyward divekick that incinerates the arena.',
                'primary_color': '#FF3366',
                'secondary_color': '#FF9900',
                'accent_color': '#FFE600',
                'is_unlocked_by_default': True,
                'unlock_level': 1,
            },
            {
                'code': 'zephyr',
                'name': 'Zephyr',
                'title': 'The Gale Ronin',
                'archetype': 'Footsies & Spacing Swordmaster',
                'difficulty': 'Medium',
                'description': 'An agile master swordsman who dominates mid-range neutral with razor-sharp slashes and whirlwind projectiles.',
                'lore': 'Exiled from the skyward cloud shrines, Zephyr wields the sacred Tempest Blade. He flows like the wind, evading danger with micro-dashes and punishing whiffs with surgical precision.',
                'stat_health': 6,
                'stat_speed': 9,
                'stat_power': 8,
                'stat_defense': 5,
                'stat_reach': 9,
                'stat_super': 8,
                'light_attack_name': 'Quick Katana Slash',
                'heavy_attack_name': 'Crescent Moon Cleave',
                'special1_name': 'Whirlwind Blade',
                'special1_desc': 'Launches a vortex projectile forward that travels along the ground, knocking up targets.',
                'special2_name': 'Mirage Gale Dash',
                'special2_desc': 'A high-speed forward teleport slice that phases behind opponents for cross-up attacks.',
                'super_name': 'Secret Art: Thousand Petal Storm',
                'super_desc': 'Unsheathes the Tempest Blade in a blinding flash of 100 simultaneous spatial cuts across the entire screen.',
                'primary_color': '#00E5FF',
                'secondary_color': '#0077FF',
                'accent_color': '#FFFFFF',
                'is_unlocked_by_default': True,
                'unlock_level': 1,
            },
            {
                'code': 'goliath',
                'name': 'Goliath',
                'title': 'The Titan Breaker',
                'archetype': 'Heavy Armored Bruiser / Grappler',
                'difficulty': 'Hard',
                'description': 'A massive armored colossus with unstoppable super armor on heavy attacks, devastating command throws, and seismic ground slams.',
                'lore': 'Engineered in the deep biomechanical foundries of Sector 9, Goliath possesses hydraulic titanium fists capable of shattering tectonic plates.',
                'stat_health': 10,
                'stat_speed': 4,
                'stat_power': 10,
                'stat_defense': 9,
                'stat_reach': 7,
                'stat_super': 6,
                'light_attack_name': 'Heavy Haymaker',
                'heavy_attack_name': 'Tectonic Overhead Crush',
                'special1_name': 'Seismic Ground Slam',
                'special1_desc': 'Slams both hydraulic fists into the earth, sending a low-traveling shockwave that trips unblocking opponents.',
                'special2_name': 'Titan Pile-Driver',
                'special2_desc': 'An armored command grab that seizes the opponent, leaps into the stratosphere, and drills them headfirst into the ground.',
                'super_name': 'Armageddon: Quake Destroyer',
                'super_desc': 'Channels maximum hydraulic reactor output into a world-ending punch that shatters the arena sound barrier.',
                'primary_color': '#39FF14',
                'secondary_color': '#208B10',
                'accent_color': '#E5FF00',
                'is_unlocked_by_default': True,
                'unlock_level': 1,
            },
            {
                'code': 'nyx',
                'name': 'Nyx',
                'title': 'The Shadow Weaver',
                'archetype': 'Tactical Assassin & Dark Zoner',
                'difficulty': 'Hard',
                'description': 'A mysterious shadow assassin who controls space with dark void kunai, shadow spike traps, and stealth displacement.',
                'lore': 'Born from the interdimensional Umbral Rift, Nyx weaves darkness into solid blades. She confuses enemies with shadow decoys and traps before dealing lethal burst damage.',
                'stat_health': 6,
                'stat_speed': 8,
                'stat_power': 8,
                'stat_defense': 6,
                'stat_reach': 8,
                'stat_super': 9,
                'light_attack_name': 'Shadow Kunai Strike',
                'heavy_attack_name': 'Dark Scythe Sweep',
                'special1_name': 'Void Shuriken Toss',
                'special1_desc': 'Hurls two dark kunai in divergent arcs, covering both air and ground angles.',
                'special2_name': 'Umbral Spike Snare',
                'special2_desc': 'Summons shadow spikes from the arena floor beneath the opponent to impale and trap them in hitstun.',
                'super_name': 'Void Singularity: Eclipse Nova',
                'super_desc': 'Opens a cosmic black hole at the center of the battlefield, pulling enemies inward before collapsing in a dark matter explosion.',
                'primary_color': '#D000FF',
                'secondary_color': '#7000FF',
                'accent_color': '#FF00A0',
                'is_unlocked_by_default': True,
                'unlock_level': 1,
            },
        ]

        for data in char_data:
            char, created = Character.objects.update_or_create(code=data['code'], defaults=data)
            status = 'Created' if created else 'Updated'
            self.stdout.write(f"  - {status} Character: {char.name}")

            # Create default & alternate skins
            Skin.objects.get_or_create(
                character=char,
                code='default',
                defaults={
                    'name': 'Default Classic',
                    'primary_color': data['primary_color'],
                    'secondary_color': data['secondary_color'],
                    'accent_color': data['accent_color'],
                    'unlock_cost_credits': 0,
                    'is_default': True,
                }
            )
            Skin.objects.get_or_create(
                character=char,
                code='cyber_neon',
                defaults={
                    'name': 'Cyber Neon Synth',
                    'primary_color': '#00FFA3',
                    'secondary_color': '#DC00FF',
                    'accent_color': '#00E5FF',
                    'unlock_cost_credits': 300,
                    'required_level': 3,
                    'is_default': False,
                }
            )
            Skin.objects.get_or_create(
                character=char,
                code='gold_champion',
                defaults={
                    'name': 'Golden Champion',
                    'primary_color': '#FFD700',
                    'secondary_color': '#FFA500',
                    'accent_color': '#FFF8DC',
                    'unlock_cost_credits': 800,
                    'required_level': 10,
                    'is_default': False,
                }
            )

        # 2. Stages
        stages_data = [
            {
                'code': 'neo_tokyo',
                'name': 'Neo-Tokyo Cyber Rooftop',
                'subtitle': 'Height: 800m • Rain & Neon Skyline',
                'bg_gradient_top': '#0A0A1F',
                'bg_gradient_bottom': '#1E1233',
                'floor_color': '#3D1C59',
                'grid_glow_color': '#FF007F',
                'particle_type': 'rain',
            },
            {
                'code': 'dojo',
                'name': 'Cyberpunk Zen Dojo',
                'subtitle': 'Holographic Bamboo & Sakura Drift',
                'bg_gradient_top': '#0D1B2A',
                'bg_gradient_bottom': '#1B263B',
                'floor_color': '#415A77',
                'grid_glow_color': '#00E5FF',
                'particle_type': 'sakura',
            },
            {
                'code': 'volcanic',
                'name': 'Magma Core Foundry',
                'subtitle': 'Subterranean Molten Reactor',
                'bg_gradient_top': '#240000',
                'bg_gradient_bottom': '#4A0E00',
                'floor_color': '#7A1C00',
                'grid_glow_color': '#FF5500',
                'particle_type': 'embers',
            },
            {
                'code': 'astral',
                'name': 'Astral Rift Dimension',
                'subtitle': 'Zero-Gravity Event Horizon',
                'bg_gradient_top': '#080014',
                'bg_gradient_bottom': '#220038',
                'floor_color': '#49007A',
                'grid_glow_color': '#D000FF',
                'particle_type': 'void',
            },
        ]
        for s in stages_data:
            stage, created = Stage.objects.update_or_create(code=s['code'], defaults=s)
            self.stdout.write(f"  - {'Created' if created else 'Updated'} Stage: {stage.name}")

        # 3. Achievements
        ach_data = [
            {
                'code': 'first_blood',
                'name': 'First Blood',
                'description': 'Win your very first battle in the Arena.',
                'category': AchievementCategory.COMBAT,
                'icon_name': 'fa-solid fa-trophy',
                'xp_reward': 100,
                'credits_reward': 50,
                'requirement_type': 'MATCHES_WON',
                'requirement_value': 1,
            },
            {
                'code': 'combo_cadet',
                'name': 'Combo Cadet',
                'description': 'Perform a combo of 4 or more consecutive hits.',
                'category': AchievementCategory.COMBAT,
                'icon_name': 'fa-solid fa-bolt',
                'xp_reward': 150,
                'credits_reward': 75,
                'requirement_type': 'COMBO_HITS',
                'requirement_value': 4,
            },
            {
                'code': 'combo_master',
                'name': 'Combo Virtuoso',
                'description': 'Execute a blistering 8+ hit combo on your opponent.',
                'category': AchievementCategory.COMBAT,
                'icon_name': 'fa-solid fa-fire-flame-curved',
                'xp_reward': 300,
                'credits_reward': 150,
                'requirement_type': 'COMBO_HITS',
                'requirement_value': 8,
            },
            {
                'code': 'flawless_victory',
                'name': 'Flawless Execution',
                'description': 'Win a match without dropping a single round (2-0 victory).',
                'category': AchievementCategory.MASTERY,
                'icon_name': 'fa-solid fa-shield-halved',
                'xp_reward': 250,
                'credits_reward': 100,
                'requirement_type': 'FLAWLESS_VICTORIES',
                'requirement_value': 1,
            },
            {
                'code': 'perfect_round',
                'name': 'Untouchable God',
                'description': 'Win a round taking 0 damage (Perfect Round).',
                'category': AchievementCategory.MASTERY,
                'icon_name': 'fa-solid fa-crown',
                'xp_reward': 500,
                'credits_reward': 250,
                'requirement_type': 'PERFECT_ROUNDS',
                'requirement_value': 1,
            },
            {
                'code': 'veteran_brawler',
                'name': 'Arena Veteran',
                'description': 'Compete in 10 full matches in the Battle Arena.',
                'category': AchievementCategory.MASTERY,
                'icon_name': 'fa-solid fa-medal',
                'xp_reward': 400,
                'credits_reward': 200,
                'requirement_type': 'MATCHES_PLAYED',
                'requirement_value': 10,
            },
            {
                'code': 'titan_slayer',
                'name': 'Titan Slayer',
                'description': 'Inflict over 10,000 total damage across all matches.',
                'category': AchievementCategory.COMBAT,
                'icon_name': 'fa-solid fa-hand-fist',
                'xp_reward': 450,
                'credits_reward': 200,
                'requirement_type': 'TOTAL_DAMAGE',
                'requirement_value': 10000,
            },
            {
                'code': 'level_10_fighter',
                'name': 'Rising Contender',
                'description': 'Reach Fighter Level 10.',
                'category': AchievementCategory.RANKED,
                'icon_name': 'fa-solid fa-star',
                'xp_reward': 600,
                'credits_reward': 300,
                'requirement_type': 'LEVEL_REACHED',
                'requirement_value': 10,
            },
            {
                'code': 'gold_tier',
                'name': 'Gold Rank Ascent',
                'description': 'Achieve an ELO rating of 1250 or higher (Gold Tier).',
                'category': AchievementCategory.RANKED,
                'icon_name': 'fa-solid fa-gem',
                'xp_reward': 800,
                'credits_reward': 500,
                'requirement_type': 'ELO_REACHED',
                'requirement_value': 1250,
            },
        ]
        for a in ach_data:
            ach, created = Achievement.objects.update_or_create(code=a['code'], defaults=a)
            self.stdout.write(f"  - {'Created' if created else 'Updated'} Achievement: {ach.name}")

        # 4. Daily Missions
        missions_data = [
            {
                'code': 'daily_brawl_3',
                'title': 'Daily Brawler',
                'description': 'Complete 3 full matches in any game mode.',
                'mission_type': 'PLAY_MATCHES',
                'target_value': 3,
                'xp_reward': 200,
                'credits_reward': 100,
            },
            {
                'code': 'daily_victory_2',
                'title': 'Victor\'s March',
                'description': 'Win 2 matches against AI or local opponents.',
                'mission_type': 'WIN_MATCHES',
                'target_value': 2,
                'xp_reward': 250,
                'credits_reward': 125,
            },
            {
                'code': 'daily_combo_5',
                'title': 'Chain Striker',
                'description': 'Land a 5-hit or higher combo in battle.',
                'mission_type': 'COMBO_HITS',
                'target_value': 5,
                'xp_reward': 200,
                'credits_reward': 100,
            },
            {
                'code': 'daily_super_art',
                'title': 'Unleash the Super',
                'description': 'Execute 2 Super Moves during matches.',
                'mission_type': 'USE_SUPERS',
                'target_value': 2,
                'xp_reward': 300,
                'credits_reward': 150,
            },
        ]
        for m in missions_data:
            mis, created = DailyMission.objects.update_or_create(code=m['code'], defaults=m)
            self.stdout.write(f"  - {'Created' if created else 'Updated'} Mission: {mis.title}")

        # 5. Active Season
        today = timezone.now().date()
        Season.objects.get_or_create(
            season_number=1,
            defaults={
                'name': 'Season 1: Neon Ascension',
                'start_date': today,
                'end_date': today + timedelta(days=90),
                'is_active': True,
            }
        )

        self.stdout.write(self.style.SUCCESS('Successfully seeded Battle Arena data!'))
