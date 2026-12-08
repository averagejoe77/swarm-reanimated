import {
    MOD_NAME,
    SWARM_FLAG,
    SWARM_SIZE_FLAG,
    SWARM_SPEED_FLAG,
    SWARM_AREA_FLAG,
    SWARM_USE_TOKEN_SCALE_FLAG,
    SWARM_SCALE_FLAG,
    SWARM_FOLLOW_TOKEN_FLAG,
    ANIM_TYPE_FLAG,
    ANIM_TYPES,
    PLACEMENT_FLAG,
    PLACEMENT_OPTIONS,
    getSwarmPlacement,
    lang
} from "./constants.mjs";

function flagName(flag_name) {
    return `flags.${MOD_NAME}.${flag_name}`;
}

function checkboxGroup(app, flag_name, label, hint) {
    const input = foundry.applications.fields.createCheckboxInput({
        name: flagName(flag_name),
        value: !!app.token.getFlag(MOD_NAME, flag_name)
    });
    return foundry.applications.fields.createFormGroup({ rootId: app.id, label, hint, input });
}

function numberGroup(app, flag_name, label, { placeholder = null, defaultValue = null, step = null, hint = null } = {}) {
    let value = app.token.getFlag(MOD_NAME, flag_name);
    if (value === undefined || value === null) value = defaultValue;
    const input = foundry.applications.fields.createNumberInput({
        name: flagName(flag_name),
        value,
        step,
        placeholder
    });
    return foundry.applications.fields.createFormGroup({ rootId: app.id, label, hint, input });
}

function selectGroup(app, flag_name, label, values, hint, { value, options } = {}) {
    const input = foundry.applications.fields.createSelectInput({
        name: flagName(flag_name),
        value: value !== undefined ? value : app.token.getFlag(MOD_NAME, flag_name),
        options: options ?? values.map(v => ({ value: v, label: v }))
    });
    return foundry.applications.fields.createFormGroup({ rootId: app.id, label, hint, input });
}

function imageSelector(app, flag_name, label) {
    const input = foundry.applications.elements.HTMLFilePickerElement.create({
        name: flagName(flag_name),
        value: app.token.getFlag(MOD_NAME, flag_name) ?? "",
        type: "imagevideo"
    });
    return foundry.applications.fields.createFormGroup({ rootId: app.id, label, input });
}

// Inject the Swarm settings into a token sheet. Works for both placed tokens (TokenConfig) and an
// actor's prototype token (PrototypeTokenConfig): both expose `app.token` with getFlag(), and both
// submit `flags.swarm-reanimated.*` form fields onto the token data. Flags saved on the prototype
// are copied to every token later dragged onto a scene, so the swarm is set up automatically.
function injectSwarmSettings(app, html) {
    if (!game.user.isGM) return;

    const appearanceTab = html.querySelector("div[data-tab='appearance']");
    if (!appearanceTab) return;

    // Renders can be partial (e.g. the prototype sheet re-renders only some parts), so drop any
    // fieldset left by an earlier render. Values are read from app.token, which is the live
    // preview while the sheet is open, so unsaved edits are kept.
    appearanceTab.querySelector("fieldset.swarm-reanimated-settings")?.remove();

    // Create a fieldset to match Foundry's own section styling (e.g. Dynamic Token Ring)
    const fieldset = document.createElement("fieldset");
    fieldset.classList.add("swarm-reanimated-settings");
    const legend = document.createElement("legend");
    legend.textContent = "Swarm";
    fieldset.append(legend);

    fieldset.append(checkboxGroup(app, SWARM_FLAG, "Enabled", lang("settings.enabled")));
    fieldset.append(selectGroup(app, PLACEMENT_FLAG, "Token Placement", PLACEMENT_OPTIONS, lang("settings.placement"), {
        value: getSwarmPlacement(app.token),
        options: PLACEMENT_OPTIONS.map(v => ({ value: v, label: lang(`placementOptions.${v}`) }))
    }));
    fieldset.append(numberGroup(app, SWARM_SIZE_FLAG, "Swarm Count",
        { placeholder: 20, defaultValue: 20, step: 1, hint: lang("settings.count") }));
    fieldset.append(numberGroup(app, SWARM_SPEED_FLAG, "Swarm Movement Speed",
        { placeholder: 1.0, defaultValue: 1.0, step: 0.1, hint: lang("settings.movement") }));
    fieldset.append(numberGroup(app, SWARM_AREA_FLAG, "Swarm Grid Size",
        { step: 0.5, hint: lang("settings.gridSize") }));
    fieldset.append(checkboxGroup(app, SWARM_FOLLOW_TOKEN_FLAG, "Move With Token",
        lang("settings.followToken")));
    fieldset.append(selectGroup(app, ANIM_TYPE_FLAG, "Animation", ANIM_TYPES,
        lang("settings.animation")));
    fieldset.append(checkboxGroup(app, SWARM_USE_TOKEN_SCALE_FLAG, "Use Token Scale",
        lang("settings.tokenScale")));
    fieldset.append(numberGroup(app, SWARM_SCALE_FLAG, "Swarm Sprite Scale",
        { placeholder: 1.0, defaultValue: 1.0, step: 0.05, hint: lang("settings.spriteScale") }));

    // Add the fieldset to the bottom of the Appearance tab
    appearanceTab.append(fieldset);

    // Set the apps height correctly
    app.setPosition();
}

Hooks.on("renderTokenConfig", injectSwarmSettings);
Hooks.on("renderPrototypeTokenConfig", injectSwarmSettings);
