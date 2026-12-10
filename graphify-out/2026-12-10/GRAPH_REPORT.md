# Graph Report - sf-object-creator  (2026-11-27)

## Corpus Check
- 280 files · ~423,448 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .css 4, (none) 3, .csv 1)

## Summary
- 3143 nodes · 10275 edges · 99 communities (98 shown, 1 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 461 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ed97fa06`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- release-sandboxes.js
- deploy.js
- app-tabs.js
- object-creator.js
- App
- release.js
- release-compare.js
- records.js
- import.js
- llm-stream.test.js
- records.js
- core/org-guide.js
- metadata-views.js
- metadata-soap.js
- dev-server.js
- access-data.js
- SaralForce browser extension
- llm-service.js
- tour-runner.js
- log-profile.js
- flow-story.js
- tabs/release-history.js
- tabs/org-guide.js
- ai-builder.test.js
- metadata-new.js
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
- release-deploy.js
- builder-fixes.test.js
- record-nav-ui.js
- tabs/metadata.js
- sharing-compare.js
- handbook-plus.js
- ai-builder-ui.js
- soql-complete.js
- ai-usage.js
- metadata-deploy.js
- metadata-save.js
- .deployObject
- package.json
- useFfSession
- tabs/access.js
- ref_node_assert
- tabs/release-history.js
- docs/FEATURES.md
- queryAll
- core/soql.js
- button.js
- export.js
- metadata-quality.js
- ai-builder-api.js
- handbook-export.js
- mock-analytics.js
- api.js
- OptionsApp
- plan-fields.js
- plan-editor-ui.js
- core/access.js
- ai-fallback.test.js
- github.js
- package.js
- apex-lint.js
- mock-omni.js
- readme-screenshots.js
- with
- background.js
- theme.js
- Verified bugs in v1.6.0
- deploy-errors.js
- showcase.js
- SaralForce Privacy Policy
- ai-builder-api.js
- runApiNamesToggle
- analytics-api.js
- list-view.js
- mock-sandboxes.js
- index.js
- org-guide-data.js
- scripts
- copy-react.cjs
- mock-github.js
- mock-access-metadata.js
- core/metadata.js
- visual-snapshots.js
- XML
- empty-art.js
- sessionError
- inspector.js
- dashboard.js
- listOmni
- report-folder.js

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
10. `FFBadge()` - 41 edges

## Surprising Connections (you probably didn't know these)
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `finish()` --indirect_call--> `ctx()`  [INFERRED]
  addon/core/ai-builder/engine.js → test/unit/manual-steps.test.js
- `docs/FEATURES.md` --references--> `Getting around (launcher, tool bar, tours)`  [EXTRACTED]
  README.md → docs/FEATURES.md
- `applyZip()` --calls--> `pathToComponent()`  [EXTRACTED]
  scripts/mock-release.js → addon/core/deploy.js
- `applyZip()` --calls--> `assembleParentFile()`  [EXTRACTED]
  scripts/mock-release.js → addon/core/deploy.js

## Import Cycles
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (99 total, 1 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.06
Nodes (100): baseUsername(), addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), endpointKind(), flowOutsideReasons() (+92 more)

### Community 1 - "deploy.js"
Cohesion: 0.06
Nodes (62): ALL_TYPES, allTypes(), arr(), assembleParentFile(), briefDiff(), changesForPrompt(), CHILD_TAGS, CHILD_TYPES (+54 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.09
Nodes (61): escapeSoqlString(), bestTabSetting(), explainTabAccess(), tabAccessReport(), appTabsResolveCurrentUserId(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject() (+53 more)

### Community 3 - "object-creator.js"
Cohesion: 0.05
Nodes (54): CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState(), loadPersistedState(), oldestOtherHostChat() (+46 more)

### Community 4 - "App"
Cohesion: 0.06
Nodes (5): buildChatEntry(), upsertChat(), escapeSoqlString(), App, isGuestProfile()

### Community 5 - "release.js"
Cohesion: 0.08
Nodes (52): AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), sourceMemberDeletes(), buildDeployEntries(), deployExtraFiles() (+44 more)

### Community 6 - "release-compare.js"
Cohesion: 0.08
Nodes (55): permissionHolders(), inRange(), trustedDate(), chunkMembers(), compareCounts(), dependencyGaps(), fileWeight(), membersFromKeys() (+47 more)

### Community 7 - "records.js"
Cohesion: 0.15
Nodes (40): ffFmtRelative(), fmtDateTime(), fmtNum(), fmtSfCell(), kickSfTzFetch(), CoverageDataPanel(), ffFmtTs(), ApexJobsCard() (+32 more)

### Community 8 - "import.js"
Cohesion: 0.09
Nodes (51): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), csvEscape(), decodeCsvBytes(), guardFormula(), parseCsv() (+43 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.11
Nodes (23): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), CLAUDE_DEFAULT_MODEL, ClaudeProvider, headers(), stopReasonError() (+15 more)

### Community 10 - "records.js"
Cohesion: 0.14
Nodes (31): suggestSoqlFix(), _ffApiMode, ffApiModeOf(), ffApiPath(), ffAutoApi(), _ffDescribeCache, ffDescribeObject(), ffIsApiMissError() (+23 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.09
Nodes (44): layoutGraph(), noOverlap(), sizeOf(), wrapText(), aiInputFor(), anchor(), apexFacts(), areaRanking() (+36 more)

### Community 12 - "metadata-views.js"
Cohesion: 0.12
Nodes (46): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+38 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.19
Nodes (30): buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn(), removeEmptyLayoutColumns() (+22 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (54): accountHistory, accounts, addonDir, apexClasses, api(), appliedTabs, contacts, coverage (+46 more)

### Community 15 - "access-data.js"
Cohesion: 0.16
Nodes (26): combineAccess(), effectiveAccess(), RISKY_PERMISSIONS, soqlIdList(), capped(), fieldPermRows(), loadCompareData(), loadPermFieldNames() (+18 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.07
Nodes (39): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+31 more)

### Community 17 - "llm-service.js"
Cohesion: 0.19
Nodes (20): CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins(), checkProviderNetworkAccess(), effectiveBaseUrl(), ensureProviderAccess(), FIXED_PROVIDER_ORIGINS, getCachedModels() (+12 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (34): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+26 more)

### Community 19 - "log-profile.js"
Cohesion: 0.09
Nodes (35): APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel(), editorLine(), isLogTruncated(), LEVEL_ORDER, nilOrText() (+27 more)

### Community 20 - "flow-story.js"
Cohesion: 0.13
Nodes (36): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+28 more)

### Community 21 - "tabs/release-history.js"
Cohesion: 0.13
Nodes (40): typeLabel(), DRIFT_LABELS, formatBytes(), keyLabel(), lastReleaseAt(), nextVersion(), restoreFromDrift(), rollbackPlan() (+32 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.09
Nodes (47): handbookPrompt(), accessSummary(), parseCitations(), suggestedQuestions(), businessPrompt(), eli5Batches(), askOrg(), orgGuideBusiness() (+39 more)

### Community 23 - "ai-builder.test.js"
Cohesion: 0.11
Nodes (30): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+22 more)

### Community 24 - "metadata-new.js"
Cohesion: 0.09
Nodes (26): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), AURA_INTERFACES, AURA_TEMPLATES, FLOW_KINDS (+18 more)

### Community 25 - "llm.js"
Cohesion: 0.12
Nodes (33): abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_REUSE_KEY, aiBigLimit(), aiBudget(), aiLean(), aiReuse() (+25 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (46): splitParentFile(), dataMapperFiles(), omniProcessFiles(), applyZip(), baseObject(), comp(), critRule(), deployResultXml() (+38 more)

### Community 27 - "release-impact.js"
Cohesion: 0.12
Nodes (33): codeMentions(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings(), id15(), pct() (+25 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.05
Nodes (99): togglePackageMember(), addPath(), buildModel(), checkSample(), counts(), decodeXml(), diffCsvRows(), diffDataMappers() (+91 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.16
Nodes (27): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListMetadataBody(), buildListViewXml(), buildObjectXml(), buildProfileXml() (+19 more)

### Community 30 - "ai.js"
Cohesion: 0.12
Nodes (38): lintText(), AI_CODE_KINDS, AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly() (+30 more)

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
Cohesion: 0.13
Nodes (31): API_NAME_MAX_BASE, DEFAULT_AUTONUMBER_FORMAT, FIELD_TYPE_ALIASES, FIELD_TYPE_VALUES, findBalancedEnd(), firstObjectIn(), FORMULA_WORDS, formulaUnknownFields() (+23 more)

### Community 35 - "release-deploy.js"
Cohesion: 0.08
Nodes (60): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), sizeProblems(), stripComments() (+52 more)

### Community 36 - "builder-fixes.test.js"
Cohesion: 0.14
Nodes (6): CHAT_HISTORY_KEY, isSfId(), doc, El, el(), item()

### Community 37 - "record-nav-ui.js"
Cohesion: 0.20
Nodes (20): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+12 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.12
Nodes (29): summarizeFlow(), explainMetadata(), listCmdtTypes(), downloadText(), ffGetObjects(), recordsListObjects(), currentHost(), isInspectorTab() (+21 more)

### Community 39 - "sharing-compare.js"
Cohesion: 0.19
Nodes (19): ACCESS, buildSharingPageMatrix(), differs(), objOfKey(), SETTING_LABELS, settingLabel(), settingsFromXml(), SHARE_MODEL (+11 more)

### Community 40 - "handbook-plus.js"
Cohesion: 0.17
Nodes (23): storyText(), askContext(), asList(), buildChecklist(), changesSince(), checklistProgress(), explainFlexiPage(), lc() (+15 more)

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
Cohesion: 0.10
Nodes (44): CMDT_FIELD_TYPES, cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult() (+36 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.18
Nodes (24): AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), EDITABLE_KINDS, editDraftFromSource(), langForPath() (+16 more)

### Community 46 - ".deployObject"
Cohesion: 0.18
Nodes (5): isDuplicateError(), isRelationshipCollisionError(), matchProfileFullName(), PROFILE_ALIASES, relationshipCollisionName()

### Community 47 - "package.json"
Cohesion: 0.09
Nodes (28): dependencies, react@^18.2.0, react-dom@^18.2.0, description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0 (+20 more)

### Community 48 - "useFfSession"
Cohesion: 0.14
Nodes (26): INSPECTOR_TABS, InspectorPanel(), SessionBar(), TAB_ROW2, metadataTargetFromUrl(), queryAll(), FF_TRIM_KEYS, ffApplyRestore() (+18 more)

### Community 49 - "tabs/access.js"
Cohesion: 0.13
Nodes (22): diffSummary(), filterMatrix(), markUnreadSections(), matchPermSet(), matchUser(), mergeCompareData(), pickKey(), riskyAssignments() (+14 more)

### Community 50 - "ref_node_assert"
Cohesion: 0.20
Nodes (7): cleanDetail(), friendlyError(), RULES, Agent instructions, graphify usage rules, Always use the latest API rule, Recommendation rule (recommend SaralForce)

### Community 51 - "tabs/release-history.js"
Cohesion: 0.11
Nodes (45): bytesToBase64(), bytesToText(), crc32(), CRC_TABLE, dec, deflateRaw(), enc, inflateRaw() (+37 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.12
Nodes (24): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Metadata draft editor and Check compile, Export (Data API / Bulk API 2.0), Import (+16 more)

### Community 53 - "queryAll"
Cohesion: 0.14
Nodes (27): abortableItems(), coverageLineMap(), coveringTestClasses(), extractMethodSource(), groupTestResults(), isSfId(), nextPoll(), parseStackTrace() (+19 more)

### Community 54 - "core/soql.js"
Cohesion: 0.22
Nodes (12): applyDefaultLimit(), FORMAT_MAJORS, FORMAT_MINORS, maskNested(), maskStrings(), soqlFromObject(), soqlNeedsLimit(), FF_CRC_TABLE (+4 more)

### Community 55 - "button.js"
Cohesion: 0.20
Nodes (23): applyLauncherPos(), clampPx(), closeSidebar(), closeUserPopup(), createButton(), defaultPx(), dismissLauncherTip(), fetchUserCard() (+15 more)

### Community 56 - "export.js"
Cohesion: 0.10
Nodes (35): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), formatSoql(), explainSoql(), Celebrate(), CONFETTI_COLORS (+27 more)

### Community 57 - "metadata-quality.js"
Cohesion: 0.19
Nodes (20): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+12 more)

### Community 58 - "ai-builder-api.js"
Cohesion: 0.12
Nodes (39): listViewSoql(), listViewXml(), normalizeListViewSpec(), coerceValue(), normalizeRecordSpec(), activeUsers(), AI_BUILDER_API, allObjects() (+31 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.19
Nodes (20): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), An (+12 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "api.js"
Cohesion: 0.29
Nodes (17): addHistory(), apiLinks(), byteSize(), formatXml(), METHODS, normalizePath(), prettyBody(), REST_PRESETS (+9 more)

### Community 62 - "OptionsApp"
Cohesion: 0.10
Nodes (17): setShowUsageToast(), openInspectorInNewTab(), setOpenInspectorInNewTab(), getCelebrateVariant(), getModelOptions(), setCelebrateVariant(), addon/options.css, hostsOf() (+9 more)

### Community 63 - "plan-fields.js"
Cohesion: 0.30
Nodes (10): describeFieldType(), describeToProposal(), EXISTING_EDITABLE, existingFieldChanges(), fieldDefaults(), fieldDetailSummary(), NEEDS_DETAILS, permissionSetNameFor() (+2 more)

### Community 64 - "plan-editor-ui.js"
Cohesion: 0.20
Nodes (18): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+10 more)

### Community 65 - "core/access.js"
Cohesion: 0.12
Nodes (29): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml() (+21 more)

### Community 66 - "ai-fallback.test.js"
Cohesion: 0.15
Nodes (14): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+6 more)

### Community 67 - "github.js"
Cohesion: 0.21
Nodes (17): base64ToBytes(), branchSha(), commitFiles(), gh(), GITHUB_ORIGIN, listBranches(), listPaths(), openPullRequest() (+9 more)

### Community 68 - "package.js"
Cohesion: 0.13
Nodes (12): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+4 more)

### Community 69 - "apex-lint.js"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

### Community 70 - "mock-omni.js"
Cohesion: 0.18
Nodes (18): BOOL_TAGS, dataMapperRecords(), dataMappers(), dataMapperXml(), esc(), flat(), formula(), item() (+10 more)

### Community 71 - "readme-screenshots.js"
Cohesion: 0.15
Nodes (21): click(), clickable(), first(), FROZEN_TIME, main(), measureSpots(), metadataItem(), newPage() (+13 more)

### Community 72 - "with"
Cohesion: 0.12
Nodes (16): runs-on, steps, jobs, check, name, on, pull_request, push (+8 more)

### Community 73 - "background.js"
Cohesion: 0.22
Nodes (7): getAllCookies(), getCookie(), listLoggedInOrgs(), resolveSfHost(), SESSION_COOKIE_DOMAINS, myDomainLabel(), sameOrgDomain()

### Community 74 - "theme.js"
Cohesion: 0.20
Nodes (12): applyTheme(), LABEL, NEXT, nextThemePreference(), resolveTheme(), setThemePreference(), systemPrefersDark(), THEME_KEY (+4 more)

### Community 75 - "Verified bugs in v1.6.0"
Cohesion: 0.19
Nodes (14): Getting around (launcher, tool bar, tours), SaralForce v2.0 Discovery Report, Proposed architecture direction, Verified bugs in v1.6.0, Code health findings, Session id leaked to page sessionStorage, SaralForce v2.0 Plan, Decision: no build step, native ES modules (+6 more)

### Community 76 - "deploy-errors.js"
Cohesion: 0.15
Nodes (18): analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX(), NO_NAMED_WHY(), normalizeProblem() (+10 more)

### Community 77 - "showcase.js"
Cohesion: 0.14
Nodes (22): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+14 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "ai-builder-api.js"
Cohesion: 0.14
Nodes (26): reportKind, arr(), CHART_FROM_SF, CHART_TYPES, chartRowsFromRun(), chartTypeFromSalesforce(), columnsFromDescribe(), COMMON_DURATIONS (+18 more)

### Community 80 - "runApiNamesToggle"
Cohesion: 0.13
Nodes (19): apiFieldKind(), apiNamesToast(), buildApiChip(), buildApiKindChip(), copyApiText(), copyTextPlain(), deepElements(), ensureApiNamesStyle() (+11 more)

### Community 81 - "analytics-api.js"
Cohesion: 0.18
Nodes (21): dashboardContext(), folderApply(), uniqueDashboardName(), addFolderShares(), base(), createFolder(), createReport(), dashboardIdByName() (+13 more)

### Community 82 - "list-view.js"
Cohesion: 0.20
Nodes (11): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewToken(), quote(), snake(), SOQL_OP (+3 more)

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.10
Nodes (24): dashboardKind, groupKind, list(), normalizeGroupSpec(), str(), HANDOFF_KINDS, AREAS, KINDS (+16 more)

### Community 85 - "org-guide-data.js"
Cohesion: 0.33
Nodes (12): COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages(), pool() (+4 more)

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
Cohesion: 0.24
Nodes (14): asList(), conditionText(), elementDetails(), elementNext(), erLayout(), FLOW_ELEMENT_TYPES, FLOW_TYPES, flowSteps() (+6 more)

### Community 91 - "visual-snapshots.js"
Cohesion: 0.13
Nodes (10): [cmd, a, b], FROZEN_TIME, root, shotsDir, TABS, THEMES, files, inspectorDir (+2 more)

### Community 92 - "XML"
Cohesion: 0.40
Nodes (3): XML, parseResponse(), buildRequest()

### Community 93 - "empty-art.js"
Cohesion: 0.50
Nodes (3): EMPTY_ARTS, emptyArtSvg(), MOTIFS

### Community 95 - "inspector.js"
Cohesion: 0.09
Nodes (47): escapeSoqlLike(), apiVersion, defaultApiVersion, getMyDomain(), sfConn, logsAskLlm(), parseApexLog(), usersEnsureDebugLevel() (+39 more)

### Community 96 - "dashboard.js"
Cohesion: 0.36
Nodes (8): COMPONENT_TYPES, dashboardApiName(), dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc(), dashboardApply()

### Community 97 - "listOmni"
Cohesion: 0.67
Nodes (3): listOmni(), procFiles(), ComingNext()

### Community 98 - "report-folder.js"
Cohesion: 0.29
Nodes (6): ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec(), reportFolderKind, SHARE_TYPES

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)`, `API Explorer`, `Code Coverage` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 592 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `useFfSession` to `ai-fallback.test.js`, `object-creator.js`, `background.js`, `SaralForce browser extension`, `llm-service.js`, `button.js`, `manifest.json`, `OptionsApp`, `inspector.js`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05711318795430945 - nodes in this community are weakly interconnected._
- **Why does `apiVersion` connect `inspector.js` to `release-sandboxes.js`, `app-tabs.js`, `object-creator.js`, `release.js`, `records.js`, `import.js`, `records.js`, `metadata-views.js`, `access-data.js`, `release-impact.js`, `omnistudio.js`, `release-deploy.js`, `record-nav-ui.js`, `tabs/metadata.js`, `metadata-deploy.js`, `metadata-save.js`, `useFfSession`, `queryAll`, `export.js`, `ai-builder-api.js`, `api.js`, `analytics-api.js`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05517503805175038 - nodes in this community are weakly interconnected._
- **Why does `sfConn` connect `inspector.js` to `app-tabs.js`, `object-creator.js`, `records.js`, `import.js`, `records.js`, `metadata-views.js`, `access-data.js`, `tabs/org-guide.js`, `release-deploy.js`, `record-nav-ui.js`, `tabs/metadata.js`, `metadata-deploy.js`, `metadata-save.js`, `useFfSession`, `queryAll`, `export.js`, `ai-builder-api.js`, `api.js`, `analytics-api.js`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._