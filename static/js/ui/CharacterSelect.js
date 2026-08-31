/**
 * Battle Arena - Interactive Character Select UI
 * Handles 3D-tilt fighter cards, stat radar displays, skin selector, and sound cues.
 */

document.addEventListener('DOMContentLoaded', () => {
    const charCards = document.querySelectorAll('.char-card');
    const p1PreviewImg = document.getElementById('p1PreviewImg');
    const p1NameLabel = document.getElementById('p1NameLabel');
    const p1TitleLabel = document.getElementById('p1TitleLabel');
    const p1DescLabel = document.getElementById('p1DescLabel');
    const p1ArchetypeBadge = document.getElementById('p1ArchetypeBadge');

    const p1InputHidden = document.getElementById('p1CharInput');
    const p2InputHidden = document.getElementById('p2CharInput');
    const stageInputHidden = document.getElementById('stageCodeInput');

    const startBattleBtn = document.getElementById('startBattleBtn');

    // Stat bars
    const barHealth = document.getElementById('barHealth');
    const barSpeed = document.getElementById('barSpeed');
    const barPower = document.getElementById('barPower');
    const barDefense = document.getElementById('barDefense');
    const barReach = document.getElementById('barReach');
    const barSuper = document.getElementById('barSuper');

    // Moves
    const moveLight = document.getElementById('moveLight');
    const moveHeavy = document.getElementById('moveHeavy');
    const moveSpec1Name = document.getElementById('moveSpec1Name');
    const moveSpec1Desc = document.getElementById('moveSpec1Desc');
    const moveSpec2Name = document.getElementById('moveSpec2Name');
    const moveSpec2Desc = document.getElementById('moveSpec2Desc');
    const moveSuperName = document.getElementById('moveSuperName');
    const moveSuperDesc = document.getElementById('moveSuperDesc');

    let selectedP1 = 'ignis';
    let selectedP2 = 'zephyr';

    charCards.forEach(card => {
        card.addEventListener('click', () => {
            const charCode = card.dataset.code;
            selectedP1 = charCode;
            if (p1InputHidden) p1InputHidden.value = charCode;

            // Highlight active card
            charCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');

            // Play select sound
            if (window.soundFX) {
                window.soundFX.ensureContext();
                window.soundFX.playLightHit();
            }

            // Update details
            updateFighterDetails(card.dataset);
        });

        // 3D card tilt effect on mouse move
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            card.style.transform = `perspective(600px) rotateY(${x * 0.08}deg) rotateX(${-y * 0.08}deg) translateY(-8px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    function updateFighterDetails(data) {
        if (p1NameLabel) p1NameLabel.innerText = data.name;
        if (p1TitleLabel) p1TitleLabel.innerText = data.title;
        if (p1DescLabel) p1DescLabel.innerText = data.description;
        if (p1ArchetypeBadge) p1ArchetypeBadge.innerText = data.archetype;

        // Animate stat bars
        if (barHealth) barHealth.style.width = `${(data.statHealth / 10) * 100}%`;
        if (barSpeed) barSpeed.style.width = `${(data.statSpeed / 10) * 100}%`;
        if (barPower) barPower.style.width = `${(data.statPower / 10) * 100}%`;
        if (barDefense) barDefense.style.width = `${(data.statDefense / 10) * 100}%`;
        if (barReach) barReach.style.width = `${(data.statReach / 10) * 100}%`;
        if (barSuper) barSuper.style.width = `${(data.statSuper / 10) * 100}%`;

        // Moves
        if (moveLight) moveLight.innerText = data.moveLight;
        if (moveHeavy) moveHeavy.innerText = data.moveHeavy;
        if (moveSpec1Name) moveSpec1Name.innerText = data.spec1Name;
        if (moveSpec1Desc) moveSpec1Desc.innerText = data.spec1Desc;
        if (moveSpec2Name) moveSpec2Name.innerText = data.spec2Name;
        if (moveSpec2Desc) moveSpec2Desc.innerText = data.spec2Desc;
        if (moveSuperName) moveSuperName.innerText = data.superName;
        if (moveSuperDesc) moveSuperDesc.innerText = data.superDesc;
    }

    // Stage Selection
    const stageItems = document.querySelectorAll('.stage-card');
    stageItems.forEach(stage => {
        stage.addEventListener('click', () => {
            stageItems.forEach(s => s.classList.remove('active-stage'));
            stage.classList.add('active-stage');
            if (stageInputHidden) stageInputHidden.value = stage.dataset.stageCode;
            if (window.soundFX) window.soundFX.playLightHit();
        });
    });

    // Initialize first card
    if (charCards.length > 0) {
        charCards[0].click();
    }
});
