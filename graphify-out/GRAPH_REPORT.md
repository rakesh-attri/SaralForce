# Graph Report - sf-object-creator  (2026-11-27)

## Corpus Check
- 275 files · ~415,580 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .css 4, (none) 3, .csv 1)

## Summary
- 3081 nodes · 10103 edges · 98 communities (97 shown, 1 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 444 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `171abbec`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- release-sandboxes.js
- deploy.js
- app-tabs.js
- object-creator.js
- App
- release.js
- release-ui.js
- records.js
- import.js
- llm-stream.test.js
- tabs/soql.js
- core/org-guide.js
- metadata-views.js
- metadata-soap.js
- dev-server.js
- release-deploy.js
- SaralForce browser extension
- llm-service.js
- tour-runner.js
- log-profile.js
- flow-story.js
- logs.js
- tabs/org-guide.js
- ai-builder.test.js
- release-state.js
- llm.js
- mock-release.js
- release-impact.js
- omnistudio.js
- metadata-xml.js
- ai.js
- manifest.json
- release-manual.js
- metadata-templates.js
- object-builder-rules.js
- tabs/access.js
- builder-fixes.test.js
- handbook-plus.js
- tabs/metadata.js
- sharing-compare.js
- access-data.js
- ai-builder-ui.js
- soql-complete.js
- ai-usage.js
- metadata-deploy.js
- metadata-save.js
- metadata-new.js
- package.json
- release-compare.js
- core/access.js
- ref_node_assert
- tabs/release-history.js
- docs/FEATURES.md
- inspector-panel.js
- record-nav-ui.js
- button.js
- apex.js
- metadata-quality.js
- deploy-errors.js
- handbook-export.js
- mock-analytics.js
- api.js
- OptionsApp
- cmdt-data.js
- .deployObject
- sf-client.js
- ai-fallback.test.js
- github.js
- visual-snapshots.js
- apex-lint.js
- mock-omni.js
- readme-screenshots.js
- with
- background.js
- package.js
- Verified bugs in v1.6.0
- theme.js
- showcase.js
- SaralForce Privacy Policy
- ai-builder-api.js
- El
- analytics-api.js
- list-view.js
- mock-sandboxes.js
- index.js
- hasValidConfig
- scripts
- copy-react.cjs
- mock-github.js
- mock-access-metadata.js
- core/metadata.js
- org-guide-data.js
- XML
- core/soql.js
- sessionError
- inspector.js
- dashboard.js
- permSetDisplayName

## God Nodes (most connected - your core abstractions)
1. `App` - 98 edges
2. `DeployView()` - 69 edges
3. `useFfSession()` - 60 edges
4. `HistoryView()` - 55 edges
5. `escapeSoqlString()` - 50 edges
6. `safeCopyText()` - 49 edges
7. `queryAll()` - 45 edges
8. `confirmDialog()` - 45 edges
9. `downloadText()` - 44 edges
10. `CompareView()` - 41 edges

## Surprising Connections (you probably didn't know these)
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `finish()` --indirect_call--> `ctx()`  [INFERRED]
  addon/core/ai-builder/engine.js → test/unit/manual-steps.test.js
- `statusOf()` --calls--> `classifyComponents()`  [EXTRACTED]
  test/unit/compare-indent.test.js → addon/core/deploy.js
- `docs/FEATURES.md` --references--> `Getting around (launcher, tool bar, tours)`  [EXTRACTED]
  README.md → docs/FEATURES.md
- `applyZip()` --calls--> `assembleParentFile()`  [EXTRACTED]
  scripts/mock-release.js → addon/core/deploy.js

## Import Cycles
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (98 total, 1 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.06
Nodes (100): baseUsername(), addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), endpointKind(), flowOutsideReasons() (+92 more)

### Community 1 - "deploy.js"
Cohesion: 0.05
Nodes (61): ALL_TYPES, arr(), assembleParentFile(), briefDiff(), buildDeployEntries(), changesForPrompt(), CHILD_TAGS, CHILD_TYPES (+53 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.10
Nodes (59): escapeSoqlString(), bestTabSetting(), explainTabAccess(), tabAccessReport(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject(), idList() (+51 more)

### Community 3 - "object-creator.js"
Cohesion: 0.07
Nodes (42): saveInspectorState(), getParentOrigin(), isFromTrustedParent(), isLoopbackOrigin(), isSalesforceOrigin(), isTrustedFrameOrigin(), postToParent(), queryHostRecord() (+34 more)

### Community 4 - "App"
Cohesion: 0.07
Nodes (3): escapeSoqlString(), App, isGuestProfile()

### Community 5 - "release.js"
Cohesion: 0.11
Nodes (56): AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), inRange(), sourceMemberDeletes(), trustedDate() (+48 more)

### Community 6 - "release-ui.js"
Cohesion: 0.13
Nodes (24): TYPE_PRESETS, backtrack(), diffLines(), diffStats(), myers(), sideBySide(), splitLines(), AiAnswer() (+16 more)

### Community 7 - "records.js"
Cohesion: 0.15
Nodes (38): fmtDateTime(), fmtNum(), fmtSfCell(), kickSfTzFetch(), useSfTimeZoneTick(), ffFmtTs(), ApexJobsCard(), AuditCard() (+30 more)

### Community 8 - "import.js"
Cohesion: 0.07
Nodes (65): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), csvEscape(), decodeCsvBytes(), guardFormula(), parseCsv() (+57 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.10
Nodes (23): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), CLAUDE_DEFAULT_MODEL, ClaudeProvider, headers(), stopReasonError() (+15 more)

### Community 10 - "tabs/soql.js"
Cohesion: 0.10
Nodes (44): formatSoql(), explainSoql(), soqlFromText(), suggestSoqlFix(), _ffApiMode, ffApiModeOf(), ffApiPath(), ffAutoApi() (+36 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.10
Nodes (41): layoutGraph(), noOverlap(), sizeOf(), wrapText(), anchor(), apexFacts(), areaRanking(), asList() (+33 more)

### Community 12 - "metadata-views.js"
Cohesion: 0.06
Nodes (77): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+69 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.17
Nodes (33): isSfId(), buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn() (+25 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (54): accountHistory, accounts, addonDir, apexClasses, api(), appliedTabs, contacts, coverage (+46 more)

### Community 15 - "release-deploy.js"
Cohesion: 0.11
Nodes (42): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), sizeProblems(), stripComments() (+34 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.08
Nodes (27): Access (Compare, Sharing, Risky, Approvals), AI Object Builder, API Explorer, App Tab Manager, Code Coverage, Development commands, Export (Data API / Bulk API 2.0), Getting around (launcher, tool bar, themes) (+19 more)

### Community 17 - "llm-service.js"
Cohesion: 0.08
Nodes (43): setShowUsageToast(), showUsageToast(), openInspectorInNewTab(), Celebrate(), CONFETTI_COLORS, CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins() (+35 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (33): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+25 more)

### Community 19 - "log-profile.js"
Cohesion: 0.15
Nodes (20): describe(), ENDS, finish(), groupBy(), insights(), lineNo(), ms(), normalizeQuery() (+12 more)

### Community 20 - "flow-story.js"
Cohesion: 0.12
Nodes (38): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+30 more)

### Community 21 - "logs.js"
Cohesion: 0.23
Nodes (18): logsAskLlm(), parseApexLog(), runSoql(), ffDatetimeLocal(), logsCreateTraceFlag(), logsDeleteApexLog(), logsDeleteTraceFlag(), logsExcerpt() (+10 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.10
Nodes (39): handbookPrompt(), checklistProgress(), businessPrompt(), eli5Batches(), askOrg(), orgGuideBusiness(), orgGuideEli5(), forgetBook() (+31 more)

### Community 23 - "ai-builder.test.js"
Cohesion: 0.11
Nodes (30): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+22 more)

### Community 24 - "release-state.js"
Cohesion: 0.15
Nodes (21): dateInZone(), daysAgoInZone(), offsetAt(), parts(), whenInZone(), zoneMidnight(), putSession(), gitCache (+13 more)

### Community 25 - "llm.js"
Cohesion: 0.10
Nodes (37): abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_REUSE_KEY, aiBigLimit(), aiBudget(), aiLean(), aiReuse() (+29 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (43): applyZip(), baseObject(), comp(), critRule(), deployResultXml(), deploys, DESCRIBE, describeXml() (+35 more)

### Community 27 - "release-impact.js"
Cohesion: 0.13
Nodes (30): codeMentions(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings(), id15(), pct() (+22 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.05
Nodes (95): togglePackageMember(), addPath(), buildModel(), checkSample(), counts(), decodeXml(), diffCsvRows(), diffDataMappers() (+87 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.09
Nodes (45): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListViewXml(), buildObjectXml(), buildRecordTypeXml(), buildSpecialFieldXml() (+37 more)

### Community 30 - "ai.js"
Cohesion: 0.12
Nodes (36): lintText(), AI_CODE_KINDS, AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly() (+28 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (33): action, default_icon, default_title, background, service_worker, type, commands, open-object-creator (+25 more)

### Community 32 - "release-manual.js"
Cohesion: 0.23
Nodes (15): detectSteps(), mergeRunbook(), names(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt() (+7 more)

### Community 33 - "metadata-templates.js"
Cohesion: 0.24
Nodes (22): APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), auraFiles(), buildDraft(), fieldLabel() (+14 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.09
Nodes (48): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+40 more)

### Community 35 - "tabs/access.js"
Cohesion: 0.14
Nodes (28): buildCompareMatrix(), buildRoleGroupMatrix(), differs(), diffSummary(), filterMatrix(), humanizePermission(), markUnreadSections(), matchPermSet() (+20 more)

### Community 36 - "builder-fixes.test.js"
Cohesion: 0.12
Nodes (18): buildChatEntry(), CHAT_HISTORY_KEY, CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState() (+10 more)

### Community 37 - "handbook-plus.js"
Cohesion: 0.15
Nodes (28): An, accessSummary(), askContext(), asList(), buildChecklist(), changesSince(), explainFlexiPage(), lc() (+20 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.12
Nodes (26): EDITABLE_KINDS, SANDBOX_ONLY_NOTE, erLayout(), relationshipsFromDescribe(), summarizeFlow(), orgApiVersions(), byId(), ComponentDetail() (+18 more)

### Community 39 - "sharing-compare.js"
Cohesion: 0.18
Nodes (18): ACCESS, buildSharingPageMatrix(), differs(), objOfKey(), SETTING_LABELS, settingLabel(), settingsFromXml(), SHARE_MODEL (+10 more)

### Community 40 - "access-data.js"
Cohesion: 0.15
Nodes (27): combineAccess(), effectiveAccess(), RISKY_PERMISSIONS, soqlIdList(), capped(), fieldPermRows(), loadCompareData(), loadPermFieldNames() (+19 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.11
Nodes (34): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), restoreSession(), AiBuilder() (+26 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "ai-usage.js"
Cohesion: 0.10
Nodes (50): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, addToTotals() (+42 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.17
Nodes (23): auraMeta(), classMeta(), compileErrorText(), draftPackage(), draftTestOptions(), esc(), isTest(), PACKAGE_KINDS (+15 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.21
Nodes (21): AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), editDraftFromSource(), langForPath(), newApexClasses() (+13 more)

### Community 46 - "metadata-new.js"
Cohesion: 0.09
Nodes (29): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), CMDT_FIELD_TYPES, AURA_INTERFACES, AURA_TEMPLATES (+21 more)

### Community 47 - "package.json"
Cohesion: 0.09
Nodes (28): dependencies, react@^18.2.0, react-dom@^18.2.0, description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0 (+20 more)

### Community 48 - "release-compare.js"
Cohesion: 0.16
Nodes (35): permissionHolders(), chunkMembers(), classifyComponents(), compKey(), componentsFromZip(), dependencyGaps(), fileWeight(), membersFromKeys() (+27 more)

### Community 49 - "core/access.js"
Cohesion: 0.15
Nodes (19): ACCESS, baseColumnLabels(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml(), describeRowDiff(), LETTER_LABEL (+11 more)

### Community 50 - "ref_node_assert"
Cohesion: 0.23
Nodes (4): cleanDetail(), friendlyError(), RULES, statusOf()

### Community 51 - "tabs/release-history.js"
Cohesion: 0.08
Nodes (56): compareCounts(), DRIFT_LABELS, formatBytes(), keyLabel(), lastReleaseAt(), nextVersion(), restoreFromDrift(), rollbackPlan() (+48 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.12
Nodes (24): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Metadata draft editor and Check compile, Export (Data API / Bulk API 2.0), Import (+16 more)

### Community 53 - "inspector-panel.js"
Cohesion: 0.15
Nodes (18): INSPECTOR_TABS, InspectorPanel(), SessionBar(), TAB_ROW2, currentHost(), metadataTargetFromUrl(), openMetadataInTab(), FF_TRIM_KEYS (+10 more)

### Community 54 - "record-nav-ui.js"
Cohesion: 0.20
Nodes (18): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+10 more)

### Community 55 - "button.js"
Cohesion: 0.11
Nodes (42): apiFieldKind(), apiNamesToast(), applyLauncherPos(), buildApiChip(), buildApiKindChip(), clampPx(), closeSidebar(), closeUserPopup() (+34 more)

### Community 56 - "apex.js"
Cohesion: 0.12
Nodes (34): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+26 more)

### Community 57 - "metadata-quality.js"
Cohesion: 0.19
Nodes (20): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+12 more)

### Community 58 - "deploy-errors.js"
Cohesion: 0.15
Nodes (19): analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX(), NO_NAMED_WHY(), normalizeProblem() (+11 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.19
Nodes (20): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), anchor() (+12 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "api.js"
Cohesion: 0.29
Nodes (17): addHistory(), apiLinks(), byteSize(), formatXml(), METHODS, normalizePath(), prettyBody(), REST_PRESETS (+9 more)

### Community 62 - "OptionsApp"
Cohesion: 0.19
Nodes (3): hostsOf(), OptionsApp, requestOrigins()

### Community 63 - "cmdt-data.js"
Cohesion: 0.23
Nodes (21): cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult(), toApiName() (+13 more)

### Community 64 - ".deployObject"
Cohesion: 0.14
Nodes (9): isDuplicateError(), isRelationshipCollisionError(), matchProfileFullName(), PROFILE_ALIASES, relationshipCollisionName(), buildProfileXml(), buildRecordTypeVisibilityXml(), isNonTransientDeployError() (+1 more)

### Community 65 - "sf-client.js"
Cohesion: 0.21
Nodes (14): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+6 more)

### Community 66 - "ai-fallback.test.js"
Cohesion: 0.21
Nodes (10): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+2 more)

### Community 67 - "github.js"
Cohesion: 0.20
Nodes (19): base64ToBytes(), bytesToBase64(), branchSha(), commitFiles(), gh(), GITHUB_ORIGIN, githubConfig(), listBranches() (+11 more)

### Community 68 - "visual-snapshots.js"
Cohesion: 0.13
Nodes (10): [cmd, a, b], FROZEN_TIME, root, shotsDir, TABS, THEMES, files, inspectorDir (+2 more)

### Community 69 - "apex-lint.js"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

### Community 70 - "mock-omni.js"
Cohesion: 0.21
Nodes (17): BOOL_TAGS, dataMapperFiles(), dataMapperRecords(), dataMappers(), dataMapperXml(), esc(), flat(), formula() (+9 more)

### Community 71 - "readme-screenshots.js"
Cohesion: 0.16
Nodes (21): click(), clickable(), first(), FROZEN_TIME, main(), measureSpots(), metadataItem(), newPage() (+13 more)

### Community 72 - "with"
Cohesion: 0.12
Nodes (16): runs-on, steps, jobs, check, name, on, pull_request, push (+8 more)

### Community 73 - "background.js"
Cohesion: 0.22
Nodes (7): getAllCookies(), getCookie(), listLoggedInOrgs(), resolveSfHost(), SESSION_COOKIE_DOMAINS, myDomainLabel(), sameOrgDomain()

### Community 74 - "package.js"
Cohesion: 0.13
Nodes (12): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+4 more)

### Community 75 - "Verified bugs in v1.6.0"
Cohesion: 0.22
Nodes (11): Getting around (launcher, tool bar, tours), SaralForce v2.0 Discovery Report, Proposed architecture direction, Code health findings, SaralForce v2.0 Plan, Decision: no build step, native ES modules, Phase 0 Foundation, Phase 2 Core refactor (sf-client, llm, csv) (+3 more)

### Community 76 - "theme.js"
Cohesion: 0.18
Nodes (13): applyTheme(), getThemePreference(), LABEL, NEXT, nextThemePreference(), resolveTheme(), setThemePreference(), systemPrefersDark() (+5 more)

### Community 77 - "showcase.js"
Cohesion: 0.18
Nodes (19): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, SHOT_SPOTS (+11 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "ai-builder-api.js"
Cohesion: 0.13
Nodes (35): arr(), CHART_FROM_SF, chartRowsFromRun(), chartTypeFromSalesforce(), columnsFromDescribe(), DATE_GRANULARITIES, dateColumnsFromDescribe(), detailRowsFromRun() (+27 more)

### Community 80 - "El"
Cohesion: 0.22
Nodes (3): El, el(), item()

### Community 81 - "analytics-api.js"
Cohesion: 0.22
Nodes (17): folderApply(), addFolderShares(), base(), createFolder(), createReport(), deleteDashboard(), deleteFolder(), deleteReport() (+9 more)

### Community 82 - "list-view.js"
Cohesion: 0.21
Nodes (15): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewSoql(), listViewToken(), listViewXml(), normalizeListViewSpec() (+7 more)

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.11
Nodes (15): dashboardKind, HANDOFF_KINDS, AREAS, KINDS, ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec() (+7 more)

### Community 85 - "hasValidConfig"
Cohesion: 0.18
Nodes (12): AnalysisReport(), analysisSectionKind(), parseAnalysisSections(), EMPTY_ARTS, emptyArtSvg(), MOTIFS, EmptyState(), auditFacts() (+4 more)

### Community 86 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, copy-react, dev, lint, package, readme-shots, snapshots, test

### Community 87 - "copy-react.cjs"
Cohesion: 0.25
Nodes (5): addonDir, files, fs, nodeModulesDir, path

### Community 88 - "mock-github.js"
Cohesion: 0.43
Nodes (5): githubState(), mockGithub(), resetGithub(), seed(), sha()

### Community 89 - "mock-access-metadata.js"
Cohesion: 0.43
Nodes (6): accessTables(), iso(), metadataTables(), permissionSetDescribe, PERMS, perms()

### Community 90 - "core/metadata.js"
Cohesion: 0.28
Nodes (12): asList(), conditionText(), elementDetails(), elementNext(), FLOW_ELEMENT_TYPES, FLOW_TYPES, flowSteps(), flowValue() (+4 more)

### Community 91 - "org-guide-data.js"
Cohesion: 0.30
Nodes (13): COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages(), pool() (+5 more)

### Community 92 - "XML"
Cohesion: 0.40
Nodes (3): XML, parseResponse(), buildRequest()

### Community 93 - "core/soql.js"
Cohesion: 0.47
Nodes (7): applyDefaultLimit(), FORMAT_MAJORS, FORMAT_MINORS, maskNested(), maskStrings(), soqlFromObject(), soqlNeedsLimit()

### Community 95 - "inspector.js"
Cohesion: 0.09
Nodes (38): apiVersion, defaultApiVersion, getMyDomain(), sfConn, usersEnsureDebugLevel(), ffIsSfId(), ffRecordUrl(), openRecordInSf() (+30 more)

### Community 96 - "dashboard.js"
Cohesion: 0.29
Nodes (10): COMPONENT_TYPES, dashboardApiName(), dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc(), dashboardApply() (+2 more)

### Community 97 - "permSetDisplayName"
Cohesion: 0.67
Nodes (3): permSetDisplayName(), summarizeRiskyAccess(), userPermSources()

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)`, `API Explorer`, `Code Coverage` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 579 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `inspector-panel.js` to `ai-fallback.test.js`, `object-creator.js`, `background.js`, `SaralForce browser extension`, `llm-service.js`, `button.js`, `manifest.json`, `inspector.js`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05711318795430945 - nodes in this community are weakly interconnected._
- **Why does `hasValidConfig()` connect `hasValidConfig` to `object-creator.js`, `App`, `release-ui.js`, `records.js`, `tabs/soql.js`, `metadata-views.js`, `llm-service.js`, `log-profile.js`, `flow-story.js`, `logs.js`, `tabs/org-guide.js`, `llm.js`, `ai.js`, `tabs/access.js`, `tabs/metadata.js`, `ai-builder-ui.js`, `metadata-new.js`, `metadata-quality.js`, `OptionsApp`, `theme.js`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.053830227743271224 - nodes in this community are weakly interconnected._
- **Why does `SaralForce browser extension` connect `SaralForce browser extension` to `llm-service.js`, `docs/FEATURES.md`, `inspector-panel.js`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._