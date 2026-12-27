export enum Gesture {
    Up = 0,
    Down = 1,
    Left = 2,
    Right = 3,

    CircleCounterClockwise = 6,
    CircleClockwise = 7,
    DoubleTap = 8,

    DoubleUp = 9,
    DoubleDown = 10,
    DoubleLeft = 11,
    DoubleRight = 12,

    Poke = 100,         // useful to re-trigger menu options
}

export enum VoiceInputMode {
    NoInput = 0,
    CommandInput = 1,
    RecordInput = 2,
    DictationInput = 3
}

export enum Sound {
    // noinspection JSUnusedGlobalSymbols
    StopSounds = 0,
    Loading = 1,
    NoUpdates = 2,
    LoseFocus = 7,
    GainFocus = 8,
    Separator = 10,
    Announcement = 11,
    Marker = 12,
    Ping = 13,
    EndContent = 14,
    SoftClick = 15,
    Empty = 16,
    Good = 17,
    Bad = 18,
    Warning = 19,
    Marker2 = 20,
    LiveTile = 21,
    MessageNotification = 22,
    Tick = 23,
    TickFast = 24,
    ConnectionUp = 25,
    ConnectionDown = 26,
    MessageReceived = 27,
    MessageReceivedBackground = 28,
    MessageSent = 29,
    KeyPress = 30,
    Open = 31,
    Close = 32,
    ExpandHint = 33,
    Expand = 34,
    Hint = 35,
    SecretHint = 36,

    Error = -1
}

export const HapticSignal = {
    Tick: "tick",                    // a very short, light tap
    NothingThere: "nothing_there",   // a faint tap
    HoverEnter: "hover_enter",       // a soft tap
    WallBump: "wall_bump",           // two firm knocks
    DoorThreshold: "door_threshold", // a light tap, a gap, a stronger tap
    Footstep: "footstep",            // a dull thud
    Pulse: "pulse",                  // a long swell that fades
    Activate: "activate"             // a strong click
} as const;

export type HapticSignal = typeof HapticSignal[keyof typeof HapticSignal];

export enum Actor {
    Informational = 0,
    Content = 1,
    DynamicContent = 2,
    DynamicInformational = 3
}

export type Language = "en" | "et" | "ru" | "es" | "fr";

export const
    EN: Language = "en",
    ET: Language = "et",
    RU: Language = "ru",
    ES: Language = "es",
    FR: Language = "fr";

export const SUPPORTED_LANGUAGES: { [key in Language]: string } = {
    [EN]: "English",
    [RU]: "Russian",
    [ET]: "Estonian",
    [ES]: "Spanish",
    [FR]: "French"
};

export interface IAudioResult {
    /** Whether the user could hear all of it. False too if the phone skipped it, or said something else in its place. */
    playedToCompletion: boolean;
    interrupted: boolean;
    interruptionInput: UserInput | null;
    endedAt: number;
}

// @ts-ignore

export interface IVoxmatePromise<T> extends Promise<T> {
    cancel(): void;
}

export interface IVoxletExecutionResult {
    timeTaken: number;
    code: number;
    data?: any;
}

export interface IResource {

    content: string | null;     // Utf-8 Decoded Response

    // Content decodes as valid json
    isValidJson: boolean;

    // Associated mime-type. Might not be set correctly.
    contentType: string;

    headers: { [name: string]: string[] };
}

export interface IHttpResult extends IResource {
    ok: boolean;
    code: number; // Time in milliseconds for the request
    time: number; // Time in milliseconds for the request
}

export type CastVoice =
    "cast:everyday_info" | "cast:everyday_content" |
    "cast:woman_warm" | "cast:man_gruff" | "cast:woman_sharp" | "cast:man_gentle" | "cast:elder_raspy" | "cast:narrator";

export interface ISpeechOptions {
    actor?: Actor;
    language?: string;
    voiceId?: string;
    voice?: CastVoice;
    expressive?: boolean;
    speed?: number;

    // If channel is provided, the speech goes to background, and is interrupted only by speaking on same channel
    channel?: string;

    visuallyHidden?: boolean;
    demo?: boolean;

    /** What the screen shows in place of the spoken text. */
    showText?: string;

    /**
     * Reads the whole text sign by sign, for passwords and codes: every sign has a name, nothing is left out, and
     * capitals are announced. Say what it is in a line of its own, before it. Names of signs are in English.
     */
    spell?: boolean;

    autoDetectLanguage?: boolean;
    languageContext?: string[];

    /** Optional structured template values interpolated into `{key}` placeholders at runtime. */
    data?: Record<string, unknown>;
    /** Optional hierarchical utterance identifier (e.g., for locale-agnostic tests and telemetry). */
    sayId?: string;

    /**
     * Makes the whole line private. Only a voice that works offline reads it, crash reports and logs leave it out, and
     * the screen shows "Private". Set it for anything that tells who the user knows, where they are, or what they wrote
     * or scanned, and for passwords and codes.
     *
     * Nothing else protects a line. Voxmate doesn't look for private words, and it doesn't remember what was typed into
     * a password field: a line that isn't marked goes to online voices, logs and the screen like any other.
     *
     * Where the text is the user's own and no secret, such as a contact's name or a note, give it as `showText` too.
     * People who see a little read along.
     */
    sensitive?: boolean;

    /** Said in place of a sensitive line if the phone has no voice for private text. Any voice may say it. */
    publicText?: string;
}

export interface ISynthesizeOptions {
    voice?: CastVoice;
    expressive?: boolean;
    cacheScope?: "shared";
    deviceFallback?: boolean;

    /** Keeps private text on the phone, as for `say()`. Not together with `cacheScope: "shared"`. */
    sensitive?: boolean;
}

export type SynthesizeRefusal = "limit" | "credits" | "offline" | "signed-out" | "unavailable";

type StripEscapedBraces<S extends string> =
    S extends `${infer Before}{{${infer After}`
        ? `${Before}${StripEscapedBraces<After>}`
        : S extends `${infer Before}}}${infer After}`
            ? `${Before}${StripEscapedBraces<After>}`
            : S;

type ExtractRawPlaceholders<S extends string> =
    S extends `${string}{${infer Key}}${infer Rest}`
        ? (Key extends "" ? never : Key) | ExtractRawPlaceholders<Rest>
        : never;

/**
 * Extracts `{placeholder}` key names from a string literal template, ignoring escaped `{{` and `}}`.
 * Evaluates to `never` for non-literal `string` or non-string types (such as `IPrompt`).
 */
export type ExtractPlaceholders<T> =
    T extends string
        ? string extends T
            ? never
            : ExtractRawPlaceholders<StripEscapedBraces<T>>
        : never;

/**
 * Required `data` object shape when `data` is supplied for template `T`.
 */
export type SpeechDataFor<T> =
    [ExtractPlaceholders<T>] extends [never]
        ? Record<string, unknown>
        : Record<ExtractPlaceholders<T>, unknown> & Record<string, unknown>;

/**
 * Speech options contract enforcing at compile time that any `{key}` placeholders in a string
 * literal template `T` are present in `options.data` whenever `data` is provided.
 */
export type SpeechOptionsFor<T, Base extends ISpeechOptions = ISpeechOptions> =
    [ExtractPlaceholders<T>] extends [never]
        ? Base
        : Omit<Base, "data"> & { data?: SpeechDataFor<T> };

export interface ITranscript {
    transcript: string;
    confidence: number;
}

export type LocalizationOf<T> = { [language in Language]?: T }
export type IPrompt = LocalizationOf<string>

export enum UserInputSource {
    // noinspection JSUnusedGlobalSymbols
    Unspecified = 0,
    Screen = 1,
    Keyboard = 2
}

export interface IKeyPress {
    char: string;
    shift: boolean;
    keyKind: KeyKind;
}

declare const onlyForComparingAndHandingBack: unique symbol;
export type KeyNumber = number & { readonly [onlyForComparingAndHandingBack]: true };

export type UserInputBase = { sequence: KeyNumber; isInterrupt: boolean; origin: number }
export type GestureUserInput = UserInputBase & { kind: "gesture", gesture: Gesture, source: UserInputSource }
export type KeyPressUserInput = UserInputBase & { kind: "keyPress" } & IKeyPress
export type CommandUserInput = UserInputBase & { kind: "command", transcript: string }
export type ObjectUserInput = UserInputBase & { kind: "object", object: any }
export type RecordingUserInput = UserInputBase & { kind: "recording", "recordingId": string }

export type UserInput = GestureUserInput | KeyPressUserInput | CommandUserInput | ObjectUserInput | RecordingUserInput

export type DeregisterFunction = () => void;

export interface IGeoLocation {
    longitude: number;
    latitude: number;
}

export interface IGPSLocation extends IGeoLocation {
    accuracy: number;
    speed?: number | null;    // ground speed in m/s, null when the platform cannot supply it
    altitude?: number | null; // metres above sea level, null when unavailable
    ageMs: number;            // how long ago the phone measured it. The first reading of a watch can be old
}

export interface ICompassReading {
    azimuth: number;  // 0..360 degrees clockwise from magnetic north (device pointing direction)
    accuracy: number; // sensor accuracy hint: -1 unknown, 0 unreliable, 1 low, 2 medium, 3 high
}

export interface IHeadingReading {
    heading?: number; // 0..360 degrees direction of travel, absent (== null) when stationary/unknown
    speed: number;    // ground speed in m/s backing the heading estimate
}

// voxmate.world is flat and seen from above. x grows to the east and y to the north, both in meters.
// Headings are degrees clockwise from north. Times are milliseconds of scene time.

export interface IWorldPoint {
    x: number;
    y: number;
}

export type WorldMaterial = "curtain" | "glass" | "wood" | "brick" | "concrete";

export interface IWorldClip {
    clipId: number;
    durationMs: number;
}

export interface IWorldObject extends IWorldPoint {
    id: string;
    facing: number;
    moving: boolean;
    paused: boolean;
}

export interface IWorldObjectOptions {
    x?: number;       // default is 0
    y?: number;       // default is 0
    facing?: number;  // default is 0
    radius?: number;  // meters, default is 0.3
    solid?: boolean;  // whether walls stop it, default is true
}

// Give either a speed or a duration.
export type WorldMoveOptions = {
    keepFacing?: boolean; // the object turns to face where it is going, unless this is true
} & ({ speed: number /* meters per second */ } | { durationMs: number })

export interface IWorldWalkOptions {
    heading: number;
    speed: number;        // meters per second
    keepFacing?: boolean; // the object turns to face the heading, unless this is true
}

export interface IWorldMoveResult {
    reason: "arrived" | "blocked" | "stopped";
    wall?: string; // the wall in the way, when blocked
}

export interface IWorldSourceOptions {
    object?: string;        // the sound follows this object, and x and y are meters to its right and ahead of it
    x?: number;             // default is 0
    y?: number;             // default is 0
    loop?: boolean;
    volume?: number;        // 0..1, default is 1
    refDistance?: number;   // full volume up to this many meters, default is 1
    maxDistance?: number;   // silent from here on, default is no limit
    startOffsetMs?: number; // where in the clip to start
}

export interface IWorldSourceResult {
    finished: boolean; // false when it was stopped or removed first
}

export interface IWorldHearing {
    distance: number; // meters
    bearing: number;  // where the sound is from the listener, as a heading
    loudness: number; // 0..1, from distance and the walls in between. Volume, ducking and facing do not change it
}

export type WorldEvent =
    | { type: "bump", object: string, wall: string, x: number, y: number }
    | { type: "enter" | "leave", object: string, area: string } // an area or a room zone

export interface IUserProfile {
    userId: string;
}

export type PhoneNumber = {
    id: number;
    number: string;
    normalizedNumber: string;
    kind: string;
}

export type Contact = {
    id: number;
    name: string;
    numbers: PhoneNumber[];
    starred: boolean;
    deleted?: true
}

export type CallResult = { callId: number | null }

export enum CallDirection {
    Incoming = 1,
    Outgoing = 2,
    Unspecified = -1
}

export type CallLogRecord = {
    id: number;
    number: string | null;
    contact: null | { displayName: string, contactId: number }
    timestamp: number;
    connected: boolean;
    direction: CallDirection
    durationMs: number;
    acknowledged: boolean
}

export type CallLog = {
    records: CallLogRecord[]
}

export interface IPlayerStatus {
    readonly duration: number;
    readonly position: number;
    readonly speed: number;
}

export interface IVoxmateVoiceDescriptor {
    voiceId: string;
    name: string | null;
    description: string | null;
    sample: string | null;
    isDefault: boolean;
    language: Language;
    gender: "Male" | "Female" | "Unspecified";
    network: boolean;
    provider: string;
    locale: string;
}

export interface IVoiceSettings {
    id: string;
    speed: number;
}

export interface IVoiceSettingsSpecification {
    info: IVoiceSettings | null;
    content: IVoiceSettings | null;
    fallbackInfo: IVoiceSettings | null;
    fallbackContent: IVoiceSettings | null;
}

export enum VoxmateKeyboard {
    Disabled = 0,
    UsQWERTYKeyboardSimplified = 1,
    UsQWERTYKeyboardGestureAware = 2
}

export interface IVoxmateSettings {

    enableHapticFeedbackOnMenuOptions: boolean;
    enableShushGesture: boolean;
    enableSpeechView: boolean;
    surfaceTheme: 0 | 1 | 2 | 3;
    devicePower: number;
    useImperialUnits: boolean;
    enableTalkBackCompatibilityMode: boolean;
    keyboard: VoxmateKeyboard,
    textToSpeechSettings: {
        defaultSpeed: number;

        [EN]: IVoiceSettingsSpecification;
        [RU]: IVoiceSettingsSpecification;
        [ET]: IVoiceSettingsSpecification;
        [ES]: IVoiceSettingsSpecification;
        [FR]: IVoiceSettingsSpecification;
    }
}

export interface IRecordingInfo {
    duration: number | null;
}

export interface IPortalToken {
    token: string;
}

export interface IMediaFile {
    resourceId: string;
    name: string; //like file name
    title: string; //file metadata extracted name
    track: number;
    size: number;
}

export interface IMediaFileFolder {
    name: string | "root";
    folders: IMediaFileFolder[];
    files: IMediaFile[];
}

export interface IMediaFileInfo {
    ok: boolean;
    album: string | null;
    artist: string | null;
    genre: string | null;
}

export type IsolateScopeFunction = (scopeId: string) => any;
export type AnyFunction<T = any> = (...params: any[]) => T;


export interface IVisionSwatch {
    pixelCount: number;
    color: string;
}

export type ScannedText = {
    blocks: {
        text: string,
        language: string
    }[];
    modelReady: boolean;
}

export interface IVision {
    resourceId: string | null;

    text: {
        text: string;
        blocks: string[];
        modelReady: boolean;
    };
    palette: {
        swatches: IVisionSwatch[];
    };
}

export interface IVoxletManifest {
    ident: string;
    name: string;
    description: string;
    assets: string[];
    preload: boolean;
    requiredEngineVersion: number;
    settingsJson: string;
    version: number;
    signature: string;
    hosts: string[];
    permissions: {
        required: string[];
        optional: string[];
        onDemand: string[];
    };
}

export interface ICastStreamInspectionResult {
    ok: boolean;
    title: string | null;
}

export enum KeyKind {
    Regular = 0,
    Backspace = 1,
    Escape = 2,
    Command = 3
}


export interface IInputMethods {
    hasSpeechToTextCapability: boolean;
    hasHardwareKeyboard: boolean;
}

export enum ClipboardDataKind {
    Empty = 0,
    Text = 1
}

export interface IClipboard {
    kind: ClipboardDataKind,
    data: string;
}

export enum SocketState {
    Connecting = 0,
    Open = 1,
    Closing = 2,
    Closed = 3
}

// noinspection JSUnusedGlobalSymbols
export enum SocketEventKind {
    Open = 0,
    TextMessage = 1,
    BinaryMessage = 2,
    Closing = 3,
    Close = 4,
    Error = 5
}

export interface ISocketInfo {
    state: number;
    bufferedAmount: number;
    protocol: string;
    extensions: string;
}

export interface ISocketEvent {
    kind: SocketEventKind;
    sequence: number;
    text: string | null;
    buffer: ArrayBuffer | null;
    error: string | null;
}

export interface INotification {
    notificationId: string;
    created: number;
    voxlet: string;
    type: "voxlet-push";
    text: string;
    title: string;
    data?: any;
    awk: boolean;
}

export type CallbackHandleId = number;
export type SocketId = string;

export type SocketEventHandler = (info: ISocketInfo, event: ISocketEvent) => void;

export interface ISocketBeat {
    text: string;
    reply: string;
    everyMs: number;
}

export interface ISocketInterruption {
    begins: string;
    ends: string;
}

export interface ISocketOptions {
    beat?: ISocketBeat;
    interruption?: ISocketInterruption;
}

export interface IYouTubePlaybackResult {
    error: boolean;
    position: number;
    duration: number;
    info: boolean;
    haveApp: boolean;
}

export interface IYouTubeVideo {
    videoId: string;
    title: string;
    channelTitle: string;
    description?: string; // Will be missing if not authed
    channelId?: string; // Will be missing if not authed
}

export interface IYouTubeSetupResult {
    ok: boolean;
    error?: string;
}

export interface IYouTubeChannel {
    channelId: string;
    title: string;
    description: string;
}

export interface IYouTubeMultipartChannelResult {
    next: string;
    channels: IYouTubeChannel[];
}

export interface IYouTubeMultipartVideoResult {
    next: string;
    videos: IYouTubeVideo[];
}

export interface IYouTubeOperationStatus {
    ok: boolean;
}

export interface IYouTubeSubscriptionStatus {
    exists: boolean;
    subscriptionId: string;
}

export interface IListedNotification extends INotification {
    wasSpoken: boolean;
}

export interface INotificationCollection {
    notifications: IListedNotification[];
}

export interface INotificationSettings {
    dnd: boolean;
    dndInForce: boolean;
}

export type VoxmateEvent = {
    kind: "settings"
    settings: IVoxmateSettings
}

export type VoxmateFeature = "beta-update-6" | "beta-update-7";

export type EnvironmentInfo = {
    readonly isDevelopment: boolean;
    readonly fuzzing: boolean;
    readonly version: {
        major: number,
        code: number
    }
    readonly features: VoxmateFeature[];
    readonly device: {
        platform: "android" | "simulator",
        version: number;
        model: string;
        locale: string;
    }
}

export type AndroidApp = { "label": string, "packageName": string }
export type AndroidAppManifest = { "apps": AndroidApp[] }

export interface VoxmatePermissionManifest {
    "location": boolean,
    "phone": boolean,
    "contacts": boolean,
    "calendar": boolean,
    "storage": boolean,
    "camera": boolean,
    "microphone": boolean,
    "launcher": boolean
}

export type VoxmatePermission = keyof VoxmatePermissionManifest | "*"

export type VoxletPermission =
    "microphone" | "camera" | "location" | "network" | "unrestricted-network" | "notifications" |
    "clipboard" | "apps" | "storage" | "ai" | "voice-actor" | "calls" | "contacts";

export type VoxmateTextEntity =
    { start: number, end: number } &
    (
        { type: "url", url: string } |
        { type: "youtube-video", videoId: string } |
        { type: "phone-number", phoneNumber: string }
        )

export type TokenizedText = {
    entities: VoxmateTextEntity[];
}

export type PlanPeriod = "month" | "year";

export interface INamedPlan {
    plan: string;
    name: string;
    period: PlanPeriod;
}

export interface IPlanPaidFor extends INamedPlan {
    storeName: string;
    isInThisStore: boolean;
    state: "active" | "payment_failed" | "on_hold";
    renews: boolean;
    endsAt: number;
    next: INamedPlan | null;
    action: PlanAction | null;
}

export type PlanAction = "cancel" | "restore";
export type PlanManaged = "cancelled" | "restored" | "nothing changed" | "page opened";

export type PlanDecision =
    { answer: "buy" } |
    { answer: "change", begins: "now" | "when_paid_time_ends" } |
    { answer: "refused", reason: "has_this_plan" | "change_is_waiting" | "payment_failed" | "plan_in_other_store" | "pays_for_two_plans" };

export interface IPlanForSale extends INamedPlan {
    productId: string;
    creditsPerMonth: number;
    price: string | null;
    pricePerMonth: string | null;
    decision: PlanDecision;
}

export interface IPlans {
    storeName: string;
    storeWords: { changeNow: string, subscriptionsPage: string };
    isStoreAccountTaken: boolean;
    has: { name: string, isGift: boolean, endsAt: number | null, creditsPerMonth: number };
    creditsLeft: number;
    hadFreeCreditsBefore: boolean;
    takenBack: { at: number, credits: number, words: string } | null;
    paysFor: IPlanPaidFor[];
    forSale: IPlanForSale[];
}

export type PlanEnding =
    "bought" | "begins later" | "cancelled" | "waiting for payment" | "declined" | "not confirmed" |
    "other account" | "other store account" | "plan has changed" | "no connection" | "store unavailable";

export type QRCode = { data: string } & (
    { type: "phone", phone: string } |
    { type: "email", email: string } |
    { type: "geo", geo: IGeoLocation } |
    { type: "link", link: { title: string, url: string } } |
    { type: "unknown" }
    );

export type RecordingId = string;
export type ResourceId = string

export type AssetStatus = "pending" | "downloading" | "ready" | "error"

// Why one of the voxlet's own files can't be used. Calls that play files reject with these too.
export type AssetFailure = "unknown-asset" | "offline" | "unavailable"

// "unavailable": the agent builder is not enabled on this engine — feature-detect on this value
// rather than probing. "building": accepted, build in progress. "ready": built and deployed; `ident`
// names the resulting voxlet. "failed": build failed; `error` carries the compile output.
export type AgentBuildStatus = "unavailable" | "building" | "ready" | "failed" | "draft" | "error";

export interface IAgentBuildResult {
    status: AgentBuildStatus;
    ident?: string;
    voxletId?: string;
    signature?: string;
    reply?: string;
    error?: string;
    detail?: string;
    validation?: unknown;
    build?: unknown;
}

// Drivers: user-supplied background voxlets providing a service-kind the engine routes to.
// A driver declares its kind + config schema statically in voxlet.json (`driver` block) and
// binds handlers at runtime with drivers.register; the handlers stream via async-generators.
// The foreground facade in v1 is voxmate.agent.chat() — an async-iterable of string deltas.

export type DriverChatRole = "system" | "user" | "assistant";

export interface IDriverChatMessage {
    role: DriverChatRole;
    content: string;
}

export interface IChatOptions {
    mode?: "auto" | "fast" | "strong";
    maxTokens?: number;
}

export type AiRefusalCode = "credits" | "limit" | "busy" | "offline" | "signed-out" | "too-long" | "unavailable";
export type DriverErrorCode = AiRefusalCode | "invalid" | "no_provider" | "driver_failed" | "cancelled";

export interface IDriverError extends Error {
    code: DriverErrorCode;
}

export interface IAiRefusal extends IDriverError {
    name: "AiRefusedError";
    code: AiRefusalCode;
}

// An async-iterable over one driver call. Lazy: the call dispatches on the first pull, so an
// unconsumed stream never reaches the driver. cancel() (or iterator return, e.g. breaking a
// for-await, or a barge-in unwinding a streaming say) aborts the call cross-VM.
export interface IDriverStream<T> extends AsyncIterableIterator<T> {
    cancel(): void;
}

export type DriverMethod = (...params: any[]) => AsyncIterable<any> | Promise<any>;

export type SecretTemplatePart =
    | { type: "literal"; value: string }
    | { type: "secret"; name: string };

export interface ISecretRef {
    readonly __voxmateSecretRef: true;
    readonly name: string;
}

export interface ISecretTemplate {
    readonly __voxmateSecretTemplate: true;
    readonly parts: ReadonlyArray<SecretTemplatePart>;
}

export function secretRef(name: string): ISecretRef {
    const trimmed = name.trim();
    if (!trimmed) {
        throw new Error("secretRef requires a non-empty secret name");
    }
    return { __voxmateSecretRef: true, name: trimmed };
}

const OAUTH_PROVIDER_ID_RE = /^[a-z0-9][a-z0-9-]{0,31}$/;

/**
 * Constructs an OAuth secret reference (`oauth:<provider>`) for use inside `secret\`Bearer ${oauthRef("spotify")}\``
 * in `voxmate.http.request`. Expanded exclusively on-device against the provider's allowed API hosts.
 */
export function oauthRef(provider: string): ISecretRef {
    const normalized = provider.trim().toLowerCase();
    if (!OAUTH_PROVIDER_ID_RE.test(normalized)) {
        throw new Error(`oauthRef requires a valid provider id (got '${provider}')`);
    }
    return secretRef(`oauth:${normalized}`);
}

export type StandardHttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS";
export type HttpMethod = StandardHttpMethod | (string & {});

export interface IHttpRequestOptions {
    followRedirects?: boolean;
    timeoutMs?: number;
    safeToRepeat?: boolean;
}

export interface IOAuthConnectionStatus {
    provider: string;
    connected: boolean;
    scopes?: string[];
    accountLabel?: string | null;
    expiresAt?: number | null;
    configured?: boolean;
    isCustomApp?: boolean;
}

export interface IOAuthConnectOptions {
    scopes?: string[];
}

export function isSecretTemplate(value: unknown): value is ISecretTemplate {
    return (
        typeof value === "object" &&
        value !== null &&
        (value as ISecretTemplate).__voxmateSecretTemplate === true &&
        Array.isArray((value as ISecretTemplate).parts)
    );
}

/**
 * Constructs a SecretTemplate expanded exclusively at outbound engine boundaries
 * (`voxmate.http.request` and `voxmate.browser.fill`). Supports both `${secretRef("name")}`
 * interpolations and inline `{name}` placeholders (escape literal braces as `{{` and `}}`).
 */
export function secret(
    strings: TemplateStringsArray,
    ...values: Array<string | number | boolean | ISecretRef>
): ISecretTemplate {
    const parts: SecretTemplatePart[] = [];
    const appendLiteral = (text: string) => {
        if (!text) return;
        const last = parts[parts.length - 1];
        if (last && last.type === "literal") {
            parts[parts.length - 1] = { type: "literal", value: last.value + text };
        } else {
            parts.push({ type: "literal", value: text });
        }
    };
    const parseSegment = (segment: string) => {
        let i = 0;
        let literalStart = 0;
        while (i < segment.length) {
            const ch = segment[i];
            if (ch === "{") {
                if (segment[i + 1] === "{") {
                    appendLiteral(segment.slice(literalStart, i) + "{");
                    i += 2;
                    literalStart = i;
                    continue;
                }
                const close = segment.indexOf("}", i + 1);
                if (close > i + 1) {
                    appendLiteral(segment.slice(literalStart, i));
                    const name = segment.slice(i + 1, close).trim();
                    if (!name) {
                        throw new Error("secret template placeholder cannot be empty");
                    }
                    parts.push({ type: "secret", name });
                    i = close + 1;
                    literalStart = i;
                    continue;
                }
            } else if (ch === "}" && segment[i + 1] === "}") {
                appendLiteral(segment.slice(literalStart, i) + "}");
                i += 2;
                literalStart = i;
                continue;
            }
            i++;
        }
        appendLiteral(segment.slice(literalStart));
    };

    for (let i = 0; i < strings.length; i++) {
        parseSegment(strings[i]);
        if (i < values.length) {
            const val = values[i];
            if (typeof val === "object" && val !== null && (val as ISecretRef).__voxmateSecretRef === true) {
                parts.push({ type: "secret", name: (val as ISecretRef).name });
            } else {
                appendLiteral(String(val));
            }
        }
    }

    return { __voxmateSecretTemplate: true, parts };
}

export interface IBrowserOpenOptions {
    hidden?: boolean;
    url?: string;
    desktop?: boolean;
    userAgent?: string;
}

export interface IBrowserWaitForOptions {
    selector?: string;
    text?: string;
    urlContains?: string;
    timeoutMs?: number;
}

export interface IBrowserScrollState {
    x: number;
    y: number;
    maxX: number;
    maxY: number;
    viewportWidth: number;
    viewportHeight: number;
}

export interface IBrowserSnapshotLandmark {
    role: string;
    tag: string;
    label?: string;
}

export interface IBrowserSnapshotHeading {
    level: number;
    text: string;
}

export interface IBrowserSnapshotOption {
    value: string;
    label: string;
    selected?: boolean;
}

export interface IBrowserSnapshotElement {
    ref: string;
    role: string;
    name: string;
    tag: string;
    type?: string;
    value?: string;
    href?: string;
    disabled?: boolean;
    selector?: string;
    placeholder?: string;
    checked?: boolean;
    required?: boolean;
    inViewport?: boolean;
    options?: IBrowserSnapshotOption[];
}

export interface IBrowserDialogEvent {
    type: "alert" | "confirm" | "prompt";
    message: string;
    defaultPrompt?: string;
    url?: string;
}

export interface IBrowserPopupEvent {
    url: string;
    handledInPlace: boolean;
}

export interface IBrowserSnapshot {
    url: string;
    title: string;
    text: string;
    elements: IBrowserSnapshotElement[];
    dialogs?: IBrowserDialogEvent[];
    popups?: IBrowserPopupEvent[];
    truncated?: boolean;
    readyState?: string;
    focusedRef?: string | null;
    scroll?: IBrowserScrollState;
    landmarks?: IBrowserSnapshotLandmark[];
    headings?: IBrowserSnapshotHeading[];
}

export interface IBrowserActionResult {
    ok: boolean;
    url?: string;
    title?: string;
    value?: unknown;
    error?: string;
    dialogs?: IBrowserDialogEvent[];
    popups?: IBrowserPopupEvent[];
}

export interface IAgentScriptRunOptions {
    scriptPath?: string;
    chatId?: string;
    timeoutMs?: number;
}

export interface IAgentScriptRunResult {
    exitCode: number;
    timedOut?: boolean;
    error?: string;
    breadcrumbs?: Array<Record<string, unknown>>;
}

// Touch maps. One finger explores: the host speaks the label of each region it enters.
// Activating a region takes a double-tap, or just lifting the finger off a "lift" region.

export type PlaneActivation = "doubleTap" | "lift";

export interface IPlaneComponent {
    kind?: "button" | "key" | "text" | "picture"; // "button" by default
    text?: string;
    strong?: boolean;
    chosen?: boolean;
    disabled?: boolean;
    shaded?: boolean;
    picture?: string;
}

export interface IPlaneRegion {
    id: string;

    // In viewport units. Where regions overlap, the last one in the list is on top.
    x: number;
    y: number;
    width: number;
    height: number;

    label?: string;
    sensitive?: boolean; // makes the label private, as for `say()`: the screen shows "Private"
    showText?: string; // what the screen shows in place of the label
    haptic?: HapticSignal | "none"; // felt when a finger enters, HoverEnter by default
    activation?: PlaneActivation;
    quiet?: boolean;
    component?: IPlaneComponent;
    types?: string;

    on?: {
        ACTIVATE?: (event: IPlaneActivateEvent) => void;
        DOUBLE_TAP?: (event: IPlaneActivateEvent) => void;
        LIFT?: (event: IPlaneActivateEvent) => void;
        HOVER?: (event: IPlaneHoverEvent) => void;
    };
}

export type Plane = {
    title?: string; // spoken when the map opens, and again when the voxlet comes back to the front
    regions: IPlaneRegion[];
    sensitive?: boolean; // makes the title and every label private, as for `say()`
    showText?: string; // what the screen shows in place of the title
    defaultActivation?: PlaneActivation; // "doubleTap" by default
    claimTwoFingerSwipe?: boolean; // without it, two-finger swipes arrive as normal gestures
    push?: boolean; // opens on top of the current map instead of replacing it
    replaces?: string;
    swipes?: boolean;
    sideways?: boolean;
    speakAfterMs?: number;
} & (
    // The size of the map in units of your choice, stretched to fill the screen.
    { viewport: { width: number, height: number }, webViewHandleId?: undefined } |
    // Or lies over a web page, in the coordinates that its "bind" events report.
    { webViewHandleId: string, viewport?: undefined }
    );

export interface IPlaneHoverEvent {
    type: "hover";
    layerId: string;
    regionId: string | null; // null once the finger has moved out into empty space
    label: string | null;
    x: number;
    y: number;
}

export interface IPlaneActivateEvent {
    type: "activate";
    layerId: string;
    regionId: string;
    mode: PlaneActivation;
    x: number;
    y: number;
}

export interface IPlaneTwoFingerSwipeEvent {
    type: "twoFingerSwipe";
    layerId: string;
    gesture: "DoubleUp" | "DoubleDown" | "DoubleLeft" | "DoubleRight";
}

export type PlaneEvent = IPlaneHoverEvent | IPlaneActivateEvent | IPlaneTwoFingerSwipeEvent;

// "~page.html" is one of the voxlet's own assets: a single HTML file of at most 1 MiB with its
// styles, scripts and images inside it.
export type WebViewSource = string | { html: string } | { url: string } | { asset: string };

export interface IWebViewLayout {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface IWebViewLoadEvent {
    type: "load";
    handleId: string;
    url: string;
}

// After "blocked" the page stays open. After any other reason it is closed.
export type WebViewErrorReason = "unknown-asset" | "offline" | "unavailable" | "too-large" | "page-lost" | "blocked";

export interface IWebViewErrorEvent {
    type: "error";
    handleId: string;
    reason: WebViewErrorReason;
}

// An element that matches one of the selectors has appeared, moved or changed.
export interface IWebViewBindEvent {
    type: "bind";
    handleId: string;
    id: string;
    selector: string;
    layout: IWebViewLayout;
    label: string;
    pathToElement: string; // for dispatchWebViewAction
    innerHTML: string;
}

export interface IWebViewUnbindEvent {
    type: "unbind";
    handleId: string;
    id: string;
}

export interface IWebViewMessageEvent {
    type: "message";
    handleId: string;
    payload: string;
}

export type WebViewBindHandler = (id: string, layout: IWebViewLayout, pathToElement: string, innerHTML: string, label: string) => void;

export interface IWebViewOptions {
    bindSelectors?: string[]; // the keys of on.bind are added to these
    throttleMs?: number;

    on?: {
        load?: (event: IWebViewLoadEvent) => void;
        error?: (event: IWebViewErrorEvent) => void;
        bind?: { [selector: string]: WebViewBindHandler } | ((event: IWebViewBindEvent) => void);
        unbind?: (event: IWebViewUnbindEvent) => void;
        message?: (event: IWebViewMessageEvent) => void;
    };
}

export interface IVoxmateStatic {

    notifications: {
        getNotifications(): IVoxmatePromise<INotificationCollection>;
        getNotifications(onlyCurrentVoxlet: boolean): IVoxmatePromise<INotificationCollection>;
        dismiss(notificationId: string): IVoxmatePromise<{}>;
        trigger(notificationId: string): IVoxmatePromise<{}>
        toggleDND(dnd: boolean): IVoxmatePromise<INotificationSettings>
        settings(): IVoxmatePromise<INotificationSettings>
    };

    environment: {
        info(): EnvironmentInfo;
    };

    permissions: {
        queryGrants(): Partial<Record<VoxletPermission, boolean>>;

        // Asks the user, and resolves to their answer. It asks at most once each time the voxlet is opened, and only for
        // permissions that voxlet.json declares.
        request(permission: VoxletPermission): IVoxmatePromise<boolean>;
    };

    vision: {
        scanQRCode(): IVoxmatePromise<QRCode>;  // Cancel this to hide the view finder
        scanText(): IVoxmatePromise<ScannedText>; // Cancel this to hide the view finder

        showQRCode(data: string): IVoxmatePromise<true>; // Cancel this to hide the QR code
        showImage(resourceId: ResourceId): IVoxmatePromise<true>; // Cancel this to hide the image
    };

    debug: {
        action(action: string, param: string, param2?: string): Promise<true>;
        dump(name: string, any: any): void
    };

    phone: {
        getCallLog(): IVoxmatePromise<CallLog>
        acknowledgeCall(callId: number): IVoxmatePromise<boolean>
        getCall(callId: number): IVoxmatePromise<CallLogRecord>

        getContacts(): IVoxmatePromise<Contact[]>;
        addContact(name: string, number: string): IVoxmatePromise<boolean>
        renameContact(contactId: number, name: string): IVoxmatePromise<boolean>
        deleteContact(contactId: number): IVoxmatePromise<boolean>
        starContact(contactId: number, star: boolean): IVoxmatePromise<boolean>

        addNumber(contactId: number, number: string): IVoxmatePromise<boolean>
        deleteNumber(numberId: number): IVoxmatePromise<boolean>

        isDialer(): IVoxmatePromise<boolean>
        promoteToDialer(): IVoxmatePromise<boolean>
        call(phoneNumber: string): IVoxmatePromise<CallResult>;
    };

    input: {

        subscribe(fn: (ui: UserInput) => void, scope: boolean): DeregisterFunction;

        keys(): UserInput[];
        read(sequence: KeyNumber): void;
        putBack(sequence: KeyNumber): void;
        onKey(fn: () => void): DeregisterFunction;

        // Notify the VM that the following gestures need to be executed in new scopes.
        // To reset, call with empty array.
        setGestureScopingIntent(gestures: Gesture[]): void;
        setRecordingScopingIntent(enable: boolean): void;
        setCommandScopingIntent(enable: boolean): void;

        // default timeout is 50ms
        // internal means VM only (no jukebox interrupts), default = true
        rejectGesture(gesture: Gesture, timeout?: number, internally?: boolean): number | undefined;

        // default timeout is 50ms
        // kind is Regular by default. Shift is inferred from capitalization
        // internal means VM only (no jukebox interrupts), default = true
        rejectKey(char: string, kind?: KeyKind, shift?: boolean, timeout?: number, internally?: boolean): number | undefined;

        // Note, if json == 'null', the rejected object will be undefined.
        rejectObject(json: string): undefined;

        setVoiceInputMode(mode: VoiceInputMode): void;

        getInputMethods(): IVoxmatePromise<IInputMethods>;

        showKeyboard(): IVoxmatePromise<boolean>
    };

    events: {
        subscribe(fn: (event: VoxmateEvent) => void): DeregisterFunction;
    };

    audio: {
        say<T extends string | IPrompt>(text: T, options?: SpeechOptionsFor<T>): IVoxmatePromise<IAudioResult>;

        preload<T extends string | IPrompt>(text: T, options?: SpeechOptionsFor<T>): IVoxmatePromise<void>;

        synthesize(text: string, options?: ISynthesizeOptions): IVoxmatePromise<IWorldClip>;

        sound(sound: Sound): void;

        haptic(signal: HapticSignal): void;

        getVoices(actor: Actor, language: Language): IVoxmatePromise<IVoxmateVoiceDescriptor[]>;

        setVolume(volume: number): void;

        stopChannel(channel: string): undefined; // Interrupts a background TTS channel

        player: {
            init(resourceId: ResourceId, streaming: boolean, background?: boolean, looping?: boolean): IVoxmatePromise<string>
            prep(playerId: string): IVoxmatePromise<boolean>
            getStatus(playerId: string): IVoxmatePromise<IPlayerStatus>

            play(playerId: string): IVoxmatePromise<IAudioResult>
            interrupt(playerId: string): IVoxmatePromise<void>;
            dispose(playerId: string): IVoxmatePromise<void>
            setSpeed(playerId: string, speed: number): IVoxmatePromise<void>
            setVolume(playerId: string, volume: number): IVoxmatePromise<void>
            setPosition(playerId: string, position: number): IVoxmatePromise<void>
        }

        recordings: {
            buffer(recordingId: RecordingId): IVoxmatePromise<string>
            info(recordingId: RecordingId): IVoxmatePromise<IRecordingInfo>
            metadata(recordingId: RecordingId): IVoxmatePromise<any>
            save(recordingId: RecordingId, meta: string): IVoxmatePromise<null>
            save(recordingId: RecordingId): IVoxmatePromise<true>

            delete(recordingId: RecordingId): IVoxmatePromise<true>
            list(): IVoxmatePromise<RecordingId[]>

            // NB. Copy makes a temporary copy. Will need to save it also.
            copy(recordingId: RecordingId): IVoxmatePromise<string>
            copy(recordingId: RecordingId, sourceIdent: string): IVoxmatePromise<string>
        }
    };

    task: {

        getCurrentScopeId(): string;

        executeOnScope(scope: string, fn: IsolateScopeFunction): boolean;

        delay(timeout: number): IVoxmatePromise<null>;

        hold(releaseId?: string): DeregisterFunction;

        isolate(fn: IsolateScopeFunction): IVoxmatePromise<boolean>;

        ground(scopeId: string): IVoxmatePromise<boolean>;

        clearAll(): void;
    };

    ui: {
        // Opens a touch map and returns its layer id. Replaces the map that the same scope has open.
        showPlane(plane: Plane, onEvent?: (event: PlaneEvent) => void): string;
        clearPlane(layerId?: string): boolean; // the topmost map by default
        moveTo(layerId: string, regionId: string | null): boolean;

        // Shows a page for people who can see the screen, and returns its handle at once.
        // To make it touchable, open a map over it with webViewHandleId.
        showWebView(source: WebViewSource, options?: IWebViewOptions): string;
        closeWebView(handleId?: string): boolean; // all of the voxlet's pages by default
        dispatchWebViewAction(handleId: string, pathToElement: string): boolean; // clicks an element
    };

    http: {
        request(url: string | ISecretTemplate, method: HttpMethod, payload: string | ISecretTemplate | null, headers: { [key: string]: string | ISecretTemplate }, options?: IHttpRequestOptions | boolean): IVoxmatePromise<IHttpResult>
        uploadResource(url: string, resourceId: ResourceId, headers: { [key: string]: string }): IVoxmatePromise<IHttpResult>
    };

    oauth: {
        connect(provider: string, options?: IOAuthConnectOptions): IVoxmatePromise<IOAuthConnectionStatus>;
        status(provider: string): IVoxmatePromise<IOAuthConnectionStatus>;
        listConnections(): IVoxmatePromise<IOAuthConnectionStatus[]>;
        disconnect(provider: string): IVoxmatePromise<boolean>;
    };

    browser: {
        open(options?: IBrowserOpenOptions): IVoxmatePromise<string>;
        close(handleId: string): IVoxmatePromise<boolean>;
        navigate(handleId: string, url: string): IVoxmatePromise<IBrowserActionResult>;
        back(handleId: string): IVoxmatePromise<IBrowserActionResult>;
        forward(handleId: string): IVoxmatePromise<IBrowserActionResult>;
        snapshot(handleId: string): IVoxmatePromise<IBrowserSnapshot>;
        click(handleId: string, selector: string): IVoxmatePromise<IBrowserActionResult>;
        fill(handleId: string, selector: string, value: string | ISecretTemplate): IVoxmatePromise<IBrowserActionResult>;
        select(handleId: string, selector: string, value: string): IVoxmatePromise<IBrowserActionResult>;
        scroll(handleId: string, direction: "up" | "down" | "left" | "right" | "top" | "bottom", amount?: number, selector?: string): IVoxmatePromise<IBrowserActionResult>;
        pressKey(handleId: string, key: string, selector?: string): IVoxmatePromise<IBrowserActionResult>;
        waitFor(handleId: string, options: IBrowserWaitForOptions): IVoxmatePromise<IBrowserActionResult>;
        evalJs(handleId: string, script: string): IVoxmatePromise<IBrowserActionResult>;
        show(handleId: string): IVoxmatePromise<boolean>;
        hide(handleId: string): IVoxmatePromise<boolean>;
        setPassThrough(handleId: string, enabled: boolean): IVoxmatePromise<boolean>;
    };

    location: {
        //TODO: GUARD-PERM-GPS
        get(): IVoxmatePromise<IGPSLocation>
        watch(handler: (location: IGPSLocation) => void): DeregisterFunction
    };

    compass: {
        watch(handler: (reading: ICompassReading) => void): DeregisterFunction
        watchHeading(handler: (reading: IHeadingReading) => void): DeregisterFunction
    };

    // A place with walls, people and sounds. The engine moves everything, muffles what is behind a wall,
    // and pauses it all while the voxlet is suspended.
    world: {
        setListener(x: number, y: number, heading?: number): void;
        attachListener(objectId: string): void; // hear from this object, facing the way it faces

        // Adding a wall, room zone or area again under the same id replaces it.
        addWall(id: string, x1: number, y1: number, x2: number, y2: number, material: WorldMaterial, options?: { solid?: boolean }): void;
        updateWall(id: string, material: WorldMaterial): void;
        setWallEnabled(id: string, enabled: boolean): void; // a door is a wall that is disabled while open
        removeWall(id: string): boolean;

        setRoomZone(id: string, x1: number, y1: number, x2: number, y2: number, options?: { ceilingHeight?: number }): void;
        removeRoomZone(id: string): boolean;
        setArea(id: string, corners: IWorldPoint[]): void;
        removeArea(id: string): boolean;

        clearScene(): void; // removes everything but the clips
        getSceneTime(): number;

        createObject(id: string, options?: IWorldObjectOptions): void;
        setObject(id: string, to: { x?: number, y?: number, facing?: number }): void; // at once
        moveObject(id: string, path: IWorldPoint[], options: WorldMoveOptions): IVoxmatePromise<IWorldMoveResult>; // stops at walls
        walkObject(id: string, options: IWorldWalkOptions): IVoxmatePromise<IWorldMoveResult>; // slides along walls
        stopObject(id: string): void;
        pauseObject(id: string): void; // holds its movement and its sounds
        resumeObject(id: string): void;
        removeObject(id: string): boolean; // and its sounds
        getObjects(): IWorldObject[];

        // Loads one of the voxlet's own assets, such as "~door.ogg". Ogg Vorbis, MP3 and WAV work.
        // All loaded clips together can take up 64 MB, about 11 minutes.
        loadClip(asset: string): IVoxmatePromise<IWorldClip>;
        unloadClip(clipId: number): boolean;

        createSource(id: string, clipId: number, options?: IWorldSourceOptions): void;
        playSource(id: string): IVoxmatePromise<IWorldSourceResult>; // from the start, or on from a pause
        pauseSource(id: string): void;
        stopSource(id: string): void;
        setSourcePosition(id: string, x: number, y: number): void;
        setSourceVolume(id: string, volume: number): void;
        getSourceTime(id: string): number; // where in the clip it is
        disposeSource(id: string): boolean;
        querySource(id: string): IWorldHearing;

        setSceneDucking(gain: number): void; // 0..1 for everything, for example 0.25 while speaking
        setRenderer(renderer: "full" | "simple"): void;

        watch(handler: (event: WorldEvent) => void): DeregisterFunction;
    };

    // The voxlet's own files, by the name they have under assets/ or in assets.lock.json.
    // They download when they are first needed. Playing "~door.ogg" also downloads it first.
    assets: {
        // Downloads files ahead of time: silently, in this order, and only while off mobile data.
        // * matches any run of characters, "/" too. Resolves at once, not when the files are there.
        prefetch(patterns: string[]): IVoxmatePromise<void>;

        status(name: string): AssetStatus;

        // Waits until the file is on the phone, on any network. Rejects with an AssetFailure.
        // The person hears a loading sound while waiting, unless loadingSound is false.
        ensure(name: string, options?: { loadingSound?: boolean }): IVoxmatePromise<void>;
    };

    filestore: {
        save(url: string, overwrite: boolean, headers: { [key: string]: string }, key: string | null): IVoxmatePromise<ResourceId>
        get(resourceId: ResourceId): IVoxmatePromise<IResource>
        mime(resourceId: ResourceId): IVoxmatePromise<string>
        exists(resourceId: ResourceId): IVoxmatePromise<boolean>
        clear(resourceId: ResourceId): IVoxmatePromise<void>
        clearAll(keep?: ResourceId[]): IVoxmatePromise<void>
        preloadAssets(): IVoxmatePromise<void>
    };

    special: {
        inspectIceCastStream(url: string): IVoxmatePromise<ICastStreamInspectionResult>
        youtube: {
            play(videoId: string, continueFrom: number): IVoxmatePromise<IYouTubePlaybackResult>
            info(videoId: string): IVoxmatePromise<IYouTubeVideo>
            subscriptions(): IVoxmatePromise<IYouTubeMultipartChannelResult>
            search(query: string): IVoxmatePromise<IYouTubeMultipartVideoResult>
            related(videoId: string): IVoxmatePromise<IYouTubeMultipartVideoResult>
            getChannelVideos(channelId: string): IVoxmatePromise<IYouTubeMultipartVideoResult>
            setup(): IVoxmatePromise<IYouTubeSetupResult>;
            checkSubscription(channelId: string): IVoxmatePromise<IYouTubeSubscriptionStatus>
            subscribe(channelId: string): IVoxmatePromise<IYouTubeOperationStatus>;
            unsubscribe(subscriptionId: string): IVoxmatePromise<IYouTubeOperationStatus>;
        }
    };

    system: {

        goto(target: string, payload?: any, version?: number): IVoxmatePromise<IVoxletExecutionResult>;
        prepare(target: string): IVoxmatePromise<boolean>;

        profile(): IVoxmatePromise<IUserProfile>;

        trigger_user_action(value: any): void;

        // Shuts down Voxmate in app-mode, Restarts in Launcher Mode.
        quit(): Promise<any>;

        requestVoxletUpdateCheck(): void;

        checkBatteryLevel(): IVoxmatePromise<number>;

        stayAwake(ms: number): void;

        copyToClipboard(kind: ClipboardDataKind, data: String): void;

        loadFromClipboard(): IVoxmatePromise<IClipboard>;

        plans: {
            list(): IVoxmatePromise<IPlans>
            buy(productId: string): IVoxmatePromise<PlanEnding>
            manage(productId?: string, action?: PlanAction): IVoxmatePromise<PlanManaged>
        }

        billboard: {
            show(text: string): IVoxmatePromise<string>
            close(postId: string): IVoxmatePromise<void>
        }

        portal: {
            getAuthToken(): IVoxmatePromise<IPortalToken>
        }

        account: {
            needsSignIn(): boolean
            signIn(): IVoxmatePromise<boolean>
            /**
             * Deletes the account of whoever is signed in on this phone. Only the main menu may call it.
             * Rejects with "no connection", "signed out" or "try again later" when nothing was deleted, and with
             * "no clear answer" when the account may be gone. If it is, the phone finds out and clears itself.
             */
            delete(): IVoxmatePromise<{ areRenewalsStopped: boolean }>
            /**
             * Erases Voxmate's own data from the phone and restarts it, so on a phone this never returns. Only the main menu
             * may call it, and only after delete(). If nobody does, the phone clears by itself a minute later.
             */
            clearPhone(): IVoxmatePromise<void>
        }

        grants: {
            getGrants(ident: string): IVoxmatePromise<Partial<Record<VoxletPermission, boolean>>>;
            recordGrant(ident: string, permission: VoxletPermission, granted: boolean): IVoxmatePromise<boolean>;
            getsTestFixes(ident: string): boolean;
            setGetsTestFixes(ident: string, wanted: boolean): IVoxmatePromise<boolean>;
        }

        external: {
            list(): IVoxmatePromise<IMediaFileFolder>;
            info(resourceId: string): IVoxmatePromise<IMediaFileInfo>;
        }

        reflection: {
            getVoxletVersion(): number;
            getVoxletManifest(): IVoxletManifest;
        }

        telemetry: {
            error(message: string, trace?: string): undefined;
            inc(key: string): void; // signal key increase
        }

        os: {
            open(uri: string): undefined
            isLauncher(): boolean;
            getAppManifest(): IVoxmatePromise<AndroidAppManifest>;
            launch(packageName: string): IVoxmatePromise<Boolean>;
            showHomeScreenSettings(): IVoxmatePromise<Boolean>
            getPermissions(required: VoxmatePermission[]): IVoxmatePromise<VoxmatePermissionManifest>
            getPermissions(required: VoxmatePermission[], request: boolean): IVoxmatePromise<VoxmatePermissionManifest>
        }
    };

    settings: {
        getVoxletSettings(): IVoxmatePromise<any>;
        setVoxletSettings(settings: any): IVoxmatePromise<void>;
        // Writes only the keys the partial names, shallow-merged host-side under the store's
        // lock. Prefer this over setVoxletSettings for anything that changes one field: a
        // whole-blob write reverts every key that changed since the writer read it.
        patchVoxletSettings(partial: any): IVoxmatePromise<void>;
        getVoxmateSettings(): IVoxmatePromise<IVoxmateSettings>;
        setVoxmateSettings(settings: IVoxmateSettings): IVoxmatePromise<unknown>;
        patchVoxmateSettings(partial: Partial<IVoxmateSettings>): IVoxmatePromise<unknown>;
    };

    utility: {
        detectLanguage(samples: string[]): IVoxmatePromise<string>
        splitIntoSentences(text: string): string[];
        extractUrls(text: string): string[];
        emojiManifest(): { [emoji: string]: string }; // Get Supported Emojis
        extractTextEntities(text: string): IVoxmatePromise<TokenizedText>
    };

    sockets: {
        openSocket(url: string, protocols: string[], headers: { [head: string]: string }, handler: SocketEventHandler, options?: ISocketOptions): SocketId
        sendData(socketId: SocketId, data: string | ArrayBuffer): void;
        listSockets(): SocketId[];
        closeSocket(socketId: SocketId, code?: number): void;
    };

    agent: {
        buildVoxlet(spec: string, voxletId?: string): IVoxmatePromise<IAgentBuildResult>;
        chat(messages: IDriverChatMessage[], opts?: IChatOptions): IDriverStream<string>;
        callIntrinsic(name: string, args?: unknown[]): IVoxmatePromise<unknown>;
        runScript(source: string, opts?: IAgentScriptRunOptions): IVoxmatePromise<IAgentScriptRunResult>;
    };

    drivers: {
        // Driver-side (background driver voxlets only).
        config(): IVoxmatePromise<any>;
        register(kind: string, methods: Record<string, DriverMethod>): void;
    };
}

/* EXPORTS */

export const global: any = Function('return this')();
export const exit: (code: number) => never = global["exit"];
export const voxmate = global["voxmate"] as IVoxmateStatic;
export default voxmate;