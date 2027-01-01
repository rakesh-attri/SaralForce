# Graph Report - sf-object-creator  (2027-01-01)

## Corpus Check
- 381 files · ~526,496 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .css 5, (none) 3, .csv 1)

## Summary
- 4070 nodes · 13138 edges · 132 communities (129 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 588 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2226900e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sandbox-api.js
- deploy.js
- app-tabs.js
- builder-fixes.test.js
- App
- release-deploy.js
- org-logins-ui.js
- useFfSession
- session-state.js
- llm-stream.test.js
- ai.js
- core/org-guide.js
- apex.js
- metadata-soap.js
- dev-server.js
- compKey
- SaralForce browser extension
- report-spec.js
- tour-runner.js
- log-profile.js
- agents-api.js
- release-ui.js
- tabs/org-guide.js
- background.js
- tabs/access.js
- cmdt-data.js
- mock-release.js
- release-compare.js
- omnistudio.js
- metadata-xml.js
- events.js
- manifest.json
- ai-builder.test.js
- metadata-new.js
- object-builder-rules.js
- core/access.js
- llm.js
- metadata-views.js
- inspector-panel.js
- release-impact.js
- org-limits-trend.js
- ai-builder-ui.js
- soql-complete.js
- users.js
- metadata-deploy.js
- metadata-save.js
- metadata-flow-scan.js
- package.json
- ai.js
- release-manual.js
- inspector.js
- tabs/release-history.js
- docs/FEATURES.md
- sharing-compare.js
- handbook.js
- llm-service.js
- metadata-templates.js
- access-data.js
- ai-builder-api.js
- handbook-export.js
- mock-analytics.js
- watchChannels
- object-creator.js
- ai-flows-api.js
- spec.js
- org-oauth.js
- ai-usage.js
- core/release-history.js
- package.js
- tabs/metadata.js
- mock-omni.js
- readme-screenshots.js
- with
- org-vault.js
- sf-client.js
- export.js
- button.js
- showcase.js
- SaralForce Privacy Policy
- import-state.js
- queryAll
- analytics-api.js
- ai-flows.test.js
- mock-sandboxes.js
- index.js
- palette.js
- scripts
- copy-react.cjs
- production.js
- api
- mock-flows.js
- ref_node_test
- XML
- core/data-lock.js
- sessionError
- logs.js
- import-undo.js
- .deployObject
- ai-flows-ui.js
- import-run.test.js
- list-view.js
- release-compare.js
- apex-lint.js
- plan-editor-ui.js
- llm-service.js
- org-guide-data.js
- visual-snapshots.js
- ai-flows.test.js
- mock-import.js
- dashboard.js
- createImportUndo
- coverage-run.js
- decompile.js
- release-state.js
- import.js
- theme.js
- org-login-worker.test.js
- friendly-error.js
- soql-plan.js
- compile.js
- unit/import-undo.test.js
- pinError
- Metadata browser
- shared/data-lock.js
- mock-events.js
- auto-lock-worker.test.js
- mock-agents.js
- org-guide-store.js
- xlsx.js
- SandShift release center
- dependencies

## God Nodes (most connected - your core abstractions)
1. `App` - 100 edges
2. `DeployView()` - 73 edges
3. `useFfSession()` - 62 edges
4. `confirmDialog()` - 60 edges
5. `HistoryView()` - 58 edges
6. `escapeSoqlString()` - 56 edges
7. `queryAll()` - 54 edges
8. `sfConn` - 49 edges
9. `FFBadge()` - 49 edges
10. `safeCopyText()` - 49 edges

## Surprising Connections (you probably didn't know these)
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `comps()` --calls--> `splitKey()`  [EXTRACTED]
  test/unit/snapshot-gaps.test.js → addon/core/deploy.js
- `statusOf()` --calls--> `classifyComponents()`  [EXTRACTED]
  test/unit/compare-indent.test.js → addon/core/deploy.js
- `MDAPI` --calls--> `textToBytes()`  [EXTRACTED]
  test/unit/source-format-types.test.js → addon/core/zip.js
- `makeOrgs()` --indirect_call--> `day()`  [INFERRED]
  scripts/mock-release.js → addon/inspector/tabs/org-limits-trend.js

## Import Cycles
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (132 total, 3 thin omitted)

### Community 0 - "sandbox-api.js"
Cohesion: 0.05
Nodes (91): baseUsername(), addIds(), asList(), backupMatchesOrg(), backupOrigin(), endpointKind(), flowOutsideReasons(), hostLabel() (+83 more)

### Community 1 - "deploy.js"
Cohesion: 0.05
Nodes (77): allowedTestLevels(), arr(), assembleParentFile(), briefDiff(), buildDeployEntries(), changesForPrompt(), CHILD_TAGS, CHILD_TYPES (+69 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.09
Nodes (60): escapeSoqlString(), bestTabSetting(), explainTabAccess(), tabAccessReport(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject(), idList() (+52 more)

### Community 3 - "builder-fixes.test.js"
Cohesion: 0.07
Nodes (22): buildChatEntry(), CHAT_HISTORY_KEY, CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState() (+14 more)

### Community 5 - "release-deploy.js"
Cohesion: 0.07
Nodes (63): chunk(), hasApexChanges(), keysFromMembers(), overwriteBaseline(), packageText(), settingsMembers(), validationFrom(), flowDeleteReport() (+55 more)

### Community 6 - "org-logins-ui.js"
Cohesion: 0.09
Nodes (40): AUTO_LOCK_DEFAULT, AUTO_LOCK_MINUTES, autoLockLabel(), lockDue(), ENV_LABELS, MAX_ORGS, MIN_PIN, MIN_UNLOCK_PIN (+32 more)

### Community 7 - "useFfSession"
Cohesion: 0.17
Nodes (36): fmtDateTime(), fmtNum(), fmtSfCell(), kickSfTzFetch(), ApexJobsCard(), AuditCard(), ffAgo(), fmtStorage() (+28 more)

### Community 8 - "session-state.js"
Cohesion: 0.28
Nodes (18): addHistory(), apiLinks(), byteSize(), changesOrg(), formatXml(), METHODS, normalizePath(), prettyBody() (+10 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.11
Nodes (22): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), ClaudeProvider, headers(), stopReasonError(), finishCheck() (+14 more)

### Community 10 - "ai.js"
Cohesion: 0.09
Nodes (49): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+41 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.09
Nodes (44): layoutGraph(), noOverlap(), sizeOf(), wrapText(), aiInputFor(), anchor(), apexFacts(), areaRanking() (+36 more)

### Community 12 - "apex.js"
Cohesion: 0.12
Nodes (33): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+25 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.14
Nodes (34): isSfId(), matchProfileFullName(), buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair() (+26 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (51): accountHistory, accounts, addonDir, apexClasses, appliedTabs, contacts, coverage, describes (+43 more)

### Community 15 - "compKey"
Cohesion: 0.15
Nodes (18): analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX(), NO_NAMED_WHY(), normalizeProblem() (+10 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.09
Nodes (23): Access (Compare, Sharing, Risky, Approvals), AI Object Builder, API Explorer, App Tab Manager, Code Coverage, Development commands, Export (Data API / Bulk API 2.0), Free (test) AI provider (+15 more)

### Community 17 - "report-spec.js"
Cohesion: 0.19
Nodes (21): arr(), CHART_FROM_SF, CHART_TYPE_MAP, CHART_TYPES, chartTypeFromSalesforce(), columnsFromDescribe(), COMMON_DURATIONS, DATE_GRANULARITIES (+13 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (34): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+26 more)

### Community 19 - "log-profile.js"
Cohesion: 0.15
Nodes (20): describe(), ENDS, finish(), groupBy(), insights(), lineNo(), ms(), normalizeQuery() (+12 more)

### Community 20 - "agents-api.js"
Cohesion: 0.16
Nodes (31): addShared(), child(), isAction(), isLink(), linkNames(), nameOf(), NAMES, outlineText() (+23 more)

### Community 21 - "release-ui.js"
Cohesion: 0.10
Nodes (31): ALL_TYPES, allTypes(), otherTypes(), TYPE_PICK, TYPE_PRESETS, backtrack(), diffLines(), diffStats() (+23 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.08
Nodes (63): storyText(), An, FLOW_KIND_LABEL, handbookPrompt(), accessSummary(), askContext(), asList(), buildChecklist() (+55 more)

### Community 23 - "background.js"
Cohesion: 0.10
Nodes (47): autoLockMinutes(), CAPTURE_MESSAGES, captureKey(), checkCapture(), currentCapture(), currentVersion(), dataLock, dropOldUndoCopies() (+39 more)

### Community 24 - "tabs/access.js"
Cohesion: 0.12
Nodes (32): buildCompareMatrix(), buildRoleGroupMatrix(), differs(), diffSummary(), filterMatrix(), humanizePermission(), markUnreadSections(), matchPermSet() (+24 more)

### Community 25 - "cmdt-data.js"
Cohesion: 0.20
Nodes (23): CMDT_FIELD_TYPES, cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult() (+15 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (47): dataMapperFiles(), omniProcessFiles(), applyZip(), baseObject(), comp(), critRule(), deployResultXml(), deploys (+39 more)

### Community 27 - "release-compare.js"
Cohesion: 0.07
Nodes (81): AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), inRange(), sourceMemberDeletes(), trustedDate() (+73 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.05
Nodes (100): addPath(), buildModel(), checkSample(), counts(), decodeXml(), diffCsvRows(), diffDataMappers(), diffSummary() (+92 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.15
Nodes (26): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListViewXml(), buildObjectXml(), buildProfileXml(), buildRecordTypeVisibilityXml() (+18 more)

### Community 30 - "events.js"
Cohesion: 0.17
Nodes (24): channelsOf(), eventTable(), matches(), sampleEvent(), toChannel(), toRow(), ALLOWANCES, eventAllowance() (+16 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (34): action, default_icon, default_popup, default_title, background, service_worker, type, commands (+26 more)

### Community 32 - "ai-builder.test.js"
Cohesion: 0.13
Nodes (28): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+20 more)

### Community 33 - "metadata-new.js"
Cohesion: 0.12
Nodes (25): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), apexHighlight(), currentHost(), isInspectorTab() (+17 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.13
Nodes (29): API_NAME_MAX_BASE, DEFAULT_AUTONUMBER_FORMAT, FIELD_TYPE_ALIASES, FIELD_TYPE_VALUES, FIELD_TYPES, findBalancedEnd(), firstObjectIn(), FORMULA_WORDS (+21 more)

### Community 35 - "core/access.js"
Cohesion: 0.15
Nodes (19): ACCESS, baseColumnLabels(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml(), describeRowDiff(), LETTER_LABEL (+11 more)

### Community 36 - "llm.js"
Cohesion: 0.07
Nodes (50): createMask(), mask(), token(), isCard(), MASK_NOTE, PHONES, SECRETS, TOKEN (+42 more)

### Community 37 - "metadata-views.js"
Cohesion: 0.12
Nodes (45): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+37 more)

### Community 38 - "inspector-panel.js"
Cohesion: 0.17
Nodes (20): InspectorPanel(), SessionBar(), TAB_ROW2, goToTool(), keepQuery(), onGoToTool(), subs, metadataTargetFromUrl() (+12 more)

### Community 39 - "release-impact.js"
Cohesion: 0.13
Nodes (30): codeMentions(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings(), id15(), pct() (+22 more)

### Community 40 - "org-limits-trend.js"
Cohesion: 0.17
Nodes (24): addPoint(), EVERY_MS, forecast(), isDue(), KEEP_MS, seriesOf(), takeLimits(), TRACKED (+16 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.11
Nodes (35): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), restoreSession(), AiBuilder() (+27 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "users.js"
Cohesion: 0.25
Nodes (14): escapeSoqlLike(), friendlyCloneError(), INTERNAL_TYPES, isExternalUserType(), usersEnsureDebugLevel(), ffIsSfId(), ffRecordUrl(), openRecordInSf() (+6 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.16
Nodes (24): auraMeta(), classMeta(), compileErrorText(), draftPackage(), draftTestOptions(), esc(), isTest(), PACKAGE_KINDS (+16 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.19
Nodes (23): AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), editDraftFromSource(), langForPath(), newApexClasses() (+15 more)

### Community 46 - "metadata-flow-scan.js"
Cohesion: 0.10
Nodes (37): asList(), CAN_FAIL, countIssues(), ELEMENTS, FLOW_RULES, idsIn(), insideLoop(), issuesText() (+29 more)

### Community 47 - "package.json"
Cohesion: 0.12
Nodes (20): description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0, pixelmatch@^6.0.0, pngjs@^7.0.0, postcss@^8.5.32 (+12 more)

### Community 48 - "ai.js"
Cohesion: 0.13
Nodes (37): lintText(), AI_CODE_KINDS, AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly() (+29 more)

### Community 49 - "release-manual.js"
Cohesion: 0.20
Nodes (16): detectSteps(), mergeRunbook(), names(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt() (+8 more)

### Community 50 - "inspector.js"
Cohesion: 0.24
Nodes (13): defaultApiVersion, getMyDomain(), startSalesforceLogin(), Constants, getBrowserType(), getClientId(), getExtensionId(), getPKCEParameters() (+5 more)

### Community 51 - "tabs/release-history.js"
Cohesion: 0.08
Nodes (65): compareCounts(), typeLabel(), base64ToBytes(), bytesToBase64(), CRC_TABLE, dec, deflateRaw(), enc (+57 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.17
Nodes (16): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Export (Data API / Bulk API 2.0), Import, Debug Logs and Profile (+8 more)

### Community 53 - "sharing-compare.js"
Cohesion: 0.18
Nodes (18): ACCESS, buildSharingPageMatrix(), differs(), objOfKey(), SETTING_LABELS, settingLabel(), settingsFromXml(), SHARE_MODEL (+10 more)

### Community 54 - "handbook.js"
Cohesion: 0.14
Nodes (35): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+27 more)

### Community 55 - "llm-service.js"
Cohesion: 0.08
Nodes (23): openInspectorInNewTab(), setOpenInspectorInNewTab(), Celebrate(), CONFETTI_COLORS, GITHUB_ORIGIN, saveGithubConfig(), testGithub(), getCelebrateVariant() (+15 more)

### Community 56 - "metadata-templates.js"
Cohesion: 0.15
Nodes (29): APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), AURA_INTERFACES, AURA_TEMPLATES, auraFiles() (+21 more)

### Community 57 - "access-data.js"
Cohesion: 0.19
Nodes (21): combineAccess(), permSetDisplayName(), capped(), loadCompareData(), loadPermFieldNames(), loadPermSetList(), loadPermSetsWithPerms(), loadRoleGroupData() (+13 more)

### Community 58 - "ai-builder-api.js"
Cohesion: 0.11
Nodes (44): normalizeGroupSpec(), listViewXml(), matchUsers(), normalizeRecordSpec(), chartRowsFromRun(), detailRowsFromRun(), toReportMetadata(), activeUsers() (+36 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.20
Nodes (19): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), anchor() (+11 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "watchChannels"
Cohesion: 0.24
Nodes (14): ALL_KEPT, codeOf(), NEW_ONLY, textOf(), watchChannels(), handshake(), loop(), send() (+6 more)

### Community 62 - "object-creator.js"
Cohesion: 0.06
Nodes (44): saveInspectorState(), isDuplicateError(), isRelationshipCollisionError(), PROFILE_ALIASES, relationshipCollisionName(), getParentOrigin(), isFromTrustedParent(), isLoopbackOrigin() (+36 more)

### Community 63 - "ai-flows-api.js"
Cohesion: 0.47
Nodes (9): flowBuilderPath(), activateFlow(), flowExists(), loadFlowVersion(), quote(), saveFlow(), tooling(), toolingQuery() (+1 more)

### Community 64 - "spec.js"
Cohesion: 0.19
Nodes (20): apiNameOf(), addFaultHandling(), arr(), autoFixFlow(), diffSpecs(), directFix(), FAULTABLE, FLOW_TYPES (+12 more)

### Community 65 - "org-oauth.js"
Cohesion: 0.17
Nodes (23): base64url(), buildAuthUrl(), DEFAULT_CLIENT_ID, exchangeCode(), makePkce(), OAUTH_SCOPE, postForm(), postToken() (+15 more)

### Community 66 - "ai-usage.js"
Cohesion: 0.09
Nodes (52): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, addToTotals() (+44 more)

### Community 67 - "core/release-history.js"
Cohesion: 0.22
Nodes (13): UNDELETABLE_TYPES, DRIFT_LABELS, driftRows(), formatBytes(), keyLabel(), lastReleaseAt(), lc(), nextVersion() (+5 more)

### Community 68 - "package.js"
Cohesion: 0.10
Nodes (16): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+8 more)

### Community 69 - "tabs/metadata.js"
Cohesion: 0.10
Nodes (37): EDITABLE_KINDS, asList(), conditionText(), elementDetails(), elementNext(), erLayout(), FLOW_ELEMENT_TYPES, FLOW_TYPES (+29 more)

### Community 70 - "mock-omni.js"
Cohesion: 0.18
Nodes (18): BOOL_TAGS, dataMapperRecords(), dataMappers(), dataMapperXml(), esc(), flat(), formula(), item() (+10 more)

### Community 71 - "readme-screenshots.js"
Cohesion: 0.15
Nodes (21): click(), clickable(), first(), FROZEN_TIME, main(), measureSpots(), metadataItem(), newPage() (+13 more)

### Community 72 - "with"
Cohesion: 0.10
Nodes (21): runs-on, steps, runs-on, steps, BROWSER_CHANNEL, jobs, browser, check (+13 more)

### Community 73 - "org-vault.js"
Cohesion: 0.14
Nodes (30): takePendingLogin(), AUTOLOGIN_MARK, CAPTURE_TTL_MS, captureOffer(), dec, deleteOrg(), enc, ENVIRONMENTS (+22 more)

### Community 74 - "sf-client.js"
Cohesion: 0.21
Nodes (14): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+6 more)

### Community 75 - "export.js"
Cohesion: 0.09
Nodes (46): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), applyDefaultLimit(), FORMAT_MAJORS, FORMAT_MINORS, formatSoql() (+38 more)

### Community 76 - "button.js"
Cohesion: 0.06
Nodes (81): apiFieldKind(), apiNamesToast(), applyLauncherPos(), buildApiChip(), buildApiKindChip(), buttonLabel(), checkSaveOffer(), clampPx() (+73 more)

### Community 77 - "showcase.js"
Cohesion: 0.15
Nodes (22): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+14 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "import-state.js"
Cohesion: 0.09
Nodes (38): isSfId(), esc(), one(), readUndelete(), undeleteEnvelope(), unesc(), sf, ffBulkFetch() (+30 more)

### Community 80 - "queryAll"
Cohesion: 0.28
Nodes (15): effectiveAccess(), soqlIdList(), fieldPermRows(), objectPermRows(), systemPermRows(), queryAll(), UserAccessCheck(), approvalAction() (+7 more)

### Community 81 - "analytics-api.js"
Cohesion: 0.13
Nodes (23): ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec(), reportFolderKind, SHARE_TYPES, dashboardContext(), folderApply() (+15 more)

### Community 82 - "ai-flows.test.js"
Cohesion: 0.33
Nodes (9): ELEMENT_LISTS, esc(), flowPackageXml(), flowToXml(), NODE_LISTS, orderedKeys(), writeValue(), isSandbox() (+1 more)

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.09
Nodes (23): dashboardKind, groupKind, list(), str(), HANDOFF_KINDS, AREAS, KINDS, API_NAME_RE (+15 more)

### Community 85 - "palette.js"
Cohesion: 0.12
Nodes (28): escapeSosl(), findRecords(), inRecords(), LIMITS, META_KINDS, NAME_FIELDS, norm(), objectActions() (+20 more)

### Community 86 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, copy-react, dev, lint, package, readme-shots, snapshots, test (+1 more)

### Community 87 - "copy-react.cjs"
Cohesion: 0.25
Nodes (5): addonDir, files, fs, nodeModulesDir, path

### Community 88 - "production.js"
Cohesion: 0.26
Nodes (13): ORG_KIND_FIELDS, ORG_KIND_LABEL, orgKindOf(), hostOf(), keyOf(), knownOrgKind(), listeners, okInProduction() (+5 more)

### Community 89 - "api"
Cohesion: 0.15
Nodes (16): api(), communityRest, dynamicTable(), field(), limitsBody(), mockExecuteAnonymous(), soapUserInfo(), soqlPage() (+8 more)

### Community 90 - "mock-flows.js"
Cohesion: 0.21
Nodes (9): addFlowDescribes(), flows, flowsLlm(), flowsRest(), pick(), PLANS, sampleOf(), SEEDED_FLOW (+1 more)

### Community 91 - "ref_node_test"
Cohesion: 0.08
Nodes (19): org, org, org, byId(), enterPin(), freePort(), loadCsv(), mockOrg() (+11 more)

### Community 92 - "XML"
Cohesion: 0.40
Nodes (3): XML, parseResponse(), buildRequest()

### Community 93 - "core/data-lock.js"
Cohesion: 0.13
Nodes (32): AES, dataLockService(), sessionPair(), isSessionKid(), keyPair(), LOCKED, LOST, mergeDataKeys() (+24 more)

### Community 95 - "logs.js"
Cohesion: 0.20
Nodes (20): logsAskLlm(), fetchPages(), runSoql(), runSoqlMore(), ffDatetimeLocal(), ffFmtTs(), logsCreateTraceFlag(), logsDeleteApexLog() (+12 more)

### Community 96 - "import-undo.js"
Cohesion: 0.13
Nodes (17): cleanUndoCopies(), confirmUndo(), refresh(), equal(), heldBack(), NUMERIC, planUndo(), surplusCopies() (+9 more)

### Community 97 - ".deployObject"
Cohesion: 0.15
Nodes (13): escapeSoqlString(), isNonTransientDeployError(), sortFieldsForDeploy(), describeFieldType(), describeToProposal(), EXISTING_EDITABLE, existingFieldChanges(), fieldDefaults() (+5 more)

### Community 98 - "ai-flows-ui.js"
Cohesion: 0.19
Nodes (21): addRecent(), AiFlows(), condText(), errText(), FaultTool(), FixIt(), FlowChat(), FlowPicker() (+13 more)

### Community 99 - "import-run.test.js"
Cohesion: 0.47
Nodes (12): createImportRuns(), collect(), finish(), follow(), keepUndo(), patch(), pickUp(), resume() (+4 more)

### Community 100 - "list-view.js"
Cohesion: 0.21
Nodes (14): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewSoql(), listViewToken(), normalizeListViewSpec(), quote() (+6 more)

### Community 101 - "release-compare.js"
Cohesion: 0.11
Nodes (38): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), permissionHolders(), sizeProblems() (+30 more)

### Community 102 - "apex-lint.js"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

### Community 103 - "plan-editor-ui.js"
Cohesion: 0.20
Nodes (18): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+10 more)

### Community 104 - "llm-service.js"
Cohesion: 0.09
Nodes (34): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+26 more)

### Community 105 - "org-guide-data.js"
Cohesion: 0.30
Nodes (13): COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages(), pool() (+5 more)

### Community 106 - "visual-snapshots.js"
Cohesion: 0.17
Nodes (9): playwright-core@^1.64.1, playwright-core, capture(), [cmd, a, b], FROZEN_TIME, root, shotsDir, TABS (+1 more)

### Community 107 - "ai-flows.test.js"
Cohesion: 0.17
Nodes (14): chatSystem(), chatUser(), contextText(), parsePlan(), planSystem(), planUser(), SAMPLES, specSystem() (+6 more)

### Community 108 - "mock-import.js"
Cohesion: 0.25
Nodes (13): bin, body(), csv(), fillBin(), importRest(), jobs, jobState(), newId() (+5 more)

### Community 110 - "dashboard.js"
Cohesion: 0.26
Nodes (11): COMPONENT_TYPES, dashboardApiName(), dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc(), dashboardApply() (+3 more)

### Community 111 - "createImportUndo"
Cohesion: 0.29
Nodes (15): createImportUndo(), before(), complete(), discard(), forget(), job(), plan(), read() (+7 more)

### Community 112 - "coverage-run.js"
Cohesion: 0.07
Nodes (54): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+46 more)

### Community 113 - "decompile.js"
Cohesion: 0.22
Nodes (11): arr(), connectorKeys, decompileFlow(), ELEMENT_KEYS, GENERATED, mergeKept(), OP_BACK, target() (+3 more)

### Community 114 - "release-state.js"
Cohesion: 0.15
Nodes (19): dateInZone(), daysAgoInZone(), offsetAt(), parts(), whenInZone(), zoneMidnight(), putSession(), gitCache (+11 more)

### Community 115 - "import.js"
Cohesion: 0.06
Nodes (71): csvEscape(), csvProblemText(), decodeCsvBytes(), guardFormula(), parseCsv(), toCsv(), unguardFormula(), stripAttributes() (+63 more)

### Community 116 - "theme.js"
Cohesion: 0.18
Nodes (13): applyTheme(), getThemePreference(), LABEL, NEXT, nextThemePreference(), resolveTheme(), setThemePreference(), systemPrefersDark() (+5 more)

### Community 117 - "org-login-worker.test.js"
Cohesion: 0.18
Nodes (4): VAULT_KEY, local, opened, session

### Community 118 - "friendly-error.js"
Cohesion: 0.70
Nodes (3): cleanDetail(), friendlyError(), RULES

### Community 119 - "soql-plan.js"
Cohesion: 0.31
Nodes (7): LEADS, n(), planText(), readPlan(), adviseQueryPlan(), PlanCard(), TONE

### Community 120 - "compile.js"
Cohesion: 0.24
Nodes (8): compileFlow(), logicOf(), nextWeekday(), RECORD_TRIGGER, SCHEDULE, VAR_DATATYPE, OPS, WEEKDAYS

### Community 121 - "unit/import-undo.test.js"
Cohesion: 0.23
Nodes (10): idChecksum(), isCheckedId(), looksLikeId(), plainId(), upsertQueries(), [A, B], fakeOrg(), id18() (+2 more)

### Community 122 - "pinError"
Cohesion: 0.47
Nodes (8): pinError(), App(), later(), save(), close(), send(), PinForm(), submit()

### Community 123 - "Metadata browser"
Cohesion: 0.29
Nodes (8): Metadata draft editor and Check compile, Metadata browser, OmniStudio Data Mappers, Org Handbook and Technical map, package.xml basket, Sandbox Studio, SandShift release center, Schema viewer and Data quality

### Community 124 - "shared/data-lock.js"
Cohesion: 0.26
Nodes (12): open(), ask(), lockBytes(), lockInfo(), lockJson(), unlockBytes(), unlockJsonAll(), openDb() (+4 more)

### Community 125 - "mock-events.js"
Cohesion: 0.32
Nodes (7): clients, eventDescribe(), eventObjects, eventsRest(), kept, put(), read()

### Community 126 - "auto-lock-worker.test.js"
Cohesion: 0.20
Nodes (3): local, now, session

### Community 127 - "mock-agents.js"
Cohesion: 0.52
Nodes (6): action(), agentFiles(), agentTables(), sub(), version(), xml()

### Community 128 - "org-guide-store.js"
Cohesion: 0.60
Nodes (5): forgetBook(), loadBook(), openDb(), saveBook(), tx()

### Community 129 - "xlsx.js"
Cohesion: 0.53
Nodes (5): FF_CRC_TABLE, ffCrc32(), ffXmlEscape(), ffZipStore(), toXlsxBlob()

### Community 130 - "SandShift release center"
Cohesion: 0.33
Nodes (6): Metadata workbench, OmniStudio Data Mapper explorer, Org Handbook, package.xml basket, Sandbox Studio, SandShift release center

### Community 131 - "dependencies"
Cohesion: 0.40
Nodes (5): dependencies, react@^18.2.0, react-dom@^18.2.0, react, react-dom

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Decision: no build step, native ES modules`, `Phase 3 UI 2.0 (rescoped)`, `Phase 6 Quality and release` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 795 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `object-creator.js` to `inspector-panel.js`, `llm-service.js`, `button.js`, `SaralForce browser extension`, `inspector.js`, `llm-service.js`, `background.js`, `manifest.json`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Decision: no build step, native ES modules` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `sandbox-api.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05112347969490827 - nodes in this community are weakly interconnected._
- **Why does `playwright-core` connect `visual-snapshots.js` to `ref_node_test`, `readme-screenshots.js`, `package.json`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.051425899953249185 - nodes in this community are weakly interconnected._
- **Why does `confirmDialog()` connect `org-logins-ui.js` to `sandbox-api.js`, `release-deploy.js`, `session-state.js`, `tabs/org-guide.js`, `tabs/access.js`, `cmdt-data.js`, `release-compare.js`, `events.js`, `org-limits-trend.js`, `ai-builder-ui.js`, `users.js`, `release-manual.js`, `tabs/release-history.js`, `ai-usage.js`, `tabs/metadata.js`, `export.js`, `import-state.js`, `queryAll`, `production.js`, `logs.js`, `ai-flows-ui.js`, `release-compare.js`, `coverage-run.js`, `import.js`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._