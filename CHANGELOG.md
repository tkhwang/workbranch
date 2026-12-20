# Changelog

## [2.47.0](https://github.com/tkhwang/workbranch/compare/v2.46.0...v2.47.0) (2026-12-20)


### Features

* **cli:** bun setup 과 Winc 를 더하고 terminal 지원 없애기 ([6591e10](https://github.com/tkhwang/workbranch/commit/6591e106c1f723d3d7c3939b94bc3ecd4650847d))


### Bug Fixes

* **cli:** base branch 변경 시 최신 lockfile 로 setup 기본값 정하기 ([90e5f17](https://github.com/tkhwang/workbranch/commit/90e5f171ce76cb0f532fd3a1a10209b30dbc8eb1))

## [2.46.0](https://github.com/tkhwang/workbranch/compare/v2.45.0...v2.46.0) (2026-12-08)


### Features

* **cli:** product agent 설정을 task 폴더에 링크하기 ([e07f5c1](https://github.com/tkhwang/workbranch/commit/e07f5c11a762834167849922f8049ce44f2453ac))
* **cli:** product agent 설정을 task 폴더에 링크하기 ([4731ff4](https://github.com/tkhwang/workbranch/commit/4731ff45c6b8fcec59f7693546693d4906c3b692))


### Bug Fixes

* **cli:** PR [#291](https://github.com/tkhwang/workbranch/issues/291) 리뷰 지적 반영하기 ([e7f685e](https://github.com/tkhwang/workbranch/commit/e7f685e01b4228a1228b6d6ec8effa96e3cbcf42))

## [2.45.0](https://github.com/tkhwang/workbranch/compare/v2.44.0...v2.45.0) (2026-12-04)


### Features

* **companion:** dashboard 에 agent timeline 보기 더하기 ([16e3f8c](https://github.com/tkhwang/workbranch/commit/16e3f8cb5397d7e05c8f7e34040782f9fa104672))
* **companion:** dashboard 에 agent timeline 보기 더하기 ([97717c8](https://github.com/tkhwang/workbranch/commit/97717c88fbf20ac7c7bcc1d098b2412fc1c11215))

## [2.44.0](https://github.com/tkhwang/workbranch/compare/v2.43.1...v2.44.0) (2026-12-03)


### Features

* **cli:** repo setup 기본값을 lockfile 로 정하고 python preset 더하기 ([1a16713](https://github.com/tkhwang/workbranch/commit/1a167138ccbdb4eae8835801f3751e5a8166365e))
* **cli:** repo setup 기본값을 lockfile 로 정하고 python preset 더하기 ([01ca117](https://github.com/tkhwang/workbranch/commit/01ca117121886da94028114898101f83f02c2da4))


### Bug Fixes

* **cli:** PR [#286](https://github.com/tkhwang/workbranch/issues/286) 리뷰 지적 반영 ([c63d2fd](https://github.com/tkhwang/workbranch/commit/c63d2fd542cb7b38e83b6f22cbf57b26faaf4542))

## [2.43.1](https://github.com/tkhwang/workbranch/compare/v2.43.0...v2.43.1) (2026-11-28)


### Bug Fixes

* **cli:** list --global 에서 접근할 수 없는 root 의 오류 이유 밝히기 ([ed16502](https://github.com/tkhwang/workbranch/commit/ed16502cafa4e5f88b92fd5476422e735c88d0dd))
* **cli:** list --global 에서 접근할 수 없는 root 의 오류 이유 밝히기 ([9df5f70](https://github.com/tkhwang/workbranch/commit/9df5f706bceeb2150f0a90eb89d3206d92a9d997))
* **cli:** PR [#276](https://github.com/tkhwang/workbranch/issues/276) 리뷰의 권한 오류 판정·root 실행 테스트 지적 반영하기 ([1a32af7](https://github.com/tkhwang/workbranch/commit/1a32af75a33fcc1df6f1c365d3565a534c61c99a))

## [2.43.0](https://github.com/tkhwang/workbranch/compare/v2.42.0...v2.43.0) (2026-11-28)


### Features

* **agent-runtime:** tool 호출·turn·todo·턴 요약을 수집하기 ([eb6d871](https://github.com/tkhwang/workbranch/commit/eb6d8711ada53e5395c64eddf5cf01da8b399a55))
* **companion:** update dashboard ui - agent observability ([380f39e](https://github.com/tkhwang/workbranch/commit/380f39e13f3dcd49a0c51d194a1b5207e80b6a08))


### Bug Fixes

* **agent-runtime:** PR [#273](https://github.com/tkhwang/workbranch/issues/273) 2차 리뷰의 턴 경계·commit 집계 지적 반영하기 ([585b10b](https://github.com/tkhwang/workbranch/commit/585b10b32029bc51ff73672aa9b74238a6447e1e))
* **agent-runtime:** PR [#273](https://github.com/tkhwang/workbranch/issues/273) 리뷰의 턴 요약·셸 분류 지적 반영하기 ([aaa9dd2](https://github.com/tkhwang/workbranch/commit/aaa9dd2abbcb6016e9d79dd09bb39dbe82998467))

## [2.42.0](https://github.com/tkhwang/workbranch/compare/v2.41.0...v2.42.0) (2026-11-26)


### Features

* **checkout:** 원격 브랜치 기반 작업 공간 생성 명령 추가하기 ([bf599fa](https://github.com/tkhwang/workbranch/commit/bf599fa07f672b3f7977b82f6d00e7e47cce84bd))
* **checkout:** 원격 브랜치 기반 작업 공간 생성 명령 추가하기 ([b9d49b5](https://github.com/tkhwang/workbranch/commit/b9d49b5b5e8357907c7168fc6a8158302b5dcc94))
* **upstream:** origin 기본 브랜치를 로컬 base 브랜치로 merge하는 upstream 명령 추가하기 ([c240673](https://github.com/tkhwang/workbranch/commit/c2406737636db41f147af4af65739c7a2f7947dc))
* **upstream:** origin 기본 브랜치를 로컬 base 브랜치로 merge하는 upstream 명령 추가하기 ([0935c12](https://github.com/tkhwang/workbranch/commit/0935c120657ac4e60c17b6f00b32f4fe673e4543))


### Bug Fixes

* **checkout:** add와 task 이름 규칙 맞추고 안내 명령 보완하기 ([3735158](https://github.com/tkhwang/workbranch/commit/37351586ba7221fdac79c1ea97541a792ca5821d))
* **checkout:** stale ref 안내 누락과 안내 명령 quoting 보완하기 ([80f0564](https://github.com/tkhwang/workbranch/commit/80f05641be6d5f1cd9ca86ba164a6f9a26ceae60))
* **checkout:** 생성·롤백 경쟁 조건과 원격 브랜치 판별 보완하기 ([9505930](https://github.com/tkhwang/workbranch/commit/95059305045a7ac0a3a71d0c2a0c9cdf793828a6))
* **registry:** Ubuntu 26.04에서 배타성이 깨지는 mkdir 잠금 교체하기 ([9fde2a5](https://github.com/tkhwang/workbranch/commit/9fde2a556cf8c23915c8568a631a4042162b9249))
* **upstream:** 2차 리뷰 지적 사항 반영하기 ([c3c8331](https://github.com/tkhwang/workbranch/commit/c3c833192f15ddc989c32c198ea70ee35183f17c))
* **upstream:** PR 리뷰 지적 사항 반영하기 ([e93cafe](https://github.com/tkhwang/workbranch/commit/e93cafef1b386857e969182615742dde0af77aad))
* **upstream:** 줄바꿈만으로 된 경로도 덮어쓰기 검사에서 보고하기 ([cc5f12b](https://github.com/tkhwang/workbranch/commit/cc5f12b1587a77283bda00ba2d351c3c1dc3d895))

## [2.41.0](https://github.com/tkhwang/workbranch/compare/v2.40.0...v2.41.0) (2026-11-02)


### Features

* **config:** PREFERRED_LANGUAGE 설정 및 config language 서브커맨드 제거하기 ([2917a77](https://github.com/tkhwang/workbranch/commit/2917a7785bf3371d9d46ba296921f25c5f94d2bf))
* **config:** PREFERRED_LANGUAGE 설정 및 config language 서브커맨드 제거하기 ([02227b6](https://github.com/tkhwang/workbranch/commit/02227b6e5ab77d80cc621800699ef9f5aef6d82d))

## [2.40.0](https://github.com/tkhwang/workbranch/compare/v2.39.0...v2.40.0) (2026-10-21)


### Features

* **dashboard:** 최근 커밋 및 메시지 표시 기능 추가하기 ([327dc15](https://github.com/tkhwang/workbranch/commit/327dc15d5d8487f048a10ab3f9f19eb092d212fa))
* **dashboard:** 최근 커밋 및 메시지 표시 기능 추가하기 ([0754f3c](https://github.com/tkhwang/workbranch/commit/0754f3cd0cc540a1372c8cd1e018de92b791214c))

## [2.39.0](https://github.com/tkhwang/workbranch/compare/v2.38.0...v2.39.0) (2026-10-21)


### Features

* **dashboard:** 대시보드 타임라인으로 상태 전환 로그 추가하기 ([13eeb3e](https://github.com/tkhwang/workbranch/commit/13eeb3e68a0a410543c2f6f74d390750cd3e1df9))
* **dashboard:** 화면 보호기 대시보드 디자인 개편하기 ([5a537ef](https://github.com/tkhwang/workbranch/commit/5a537efcef120ac46d941fb5cff527ab0118819f))
* **runtime:** 재생성된 작업 공간이 이전 타임라인을 상속받지 않도록 수정하기 ([16f53e2](https://github.com/tkhwang/workbranch/commit/16f53e27cb82d7ac2fac8ac11c5ff4085b979ed0))
* **styles:** Flat UI "US" 팔레트로 색상 조정하기 ([879428c](https://github.com/tkhwang/workbranch/commit/879428c35107825a498d50d11497b94e8fbf8e7d))
* **ui:** update dashboard UI ([4e684d4](https://github.com/tkhwang/workbranch/commit/4e684d40e6ecefaa96867f1a2e32e2e888f611c7))

## [2.38.0](https://github.com/tkhwang/workbranch/compare/v2.37.0...v2.38.0) (2026-10-17)


### Features

* **agent-runtime:** 동시 작성자의 커밋 대기 시간 조정하기 ([eca58db](https://github.com/tkhwang/workbranch/commit/eca58db85b5af5d467b4df98ebe47b383a5da844))
* **ui:** Settings 뷰를 카테고리 탭으로 나누어 구조 정리하기 ([a8af667](https://github.com/tkhwang/workbranch/commit/a8af667c13d735d938f52693c8cc1b5a57b9bf44))
* **ui:** Settings 뷰를 카테고리 탭으로 나누어 구조 정리하기 ([68a166a](https://github.com/tkhwang/workbranch/commit/68a166a8449ab641990129c0c3c66b6505dba09a))


### Bug Fixes

* **connections:** Main에 상태 확인 실패 결과 표시하기 ([cb19819](https://github.com/tkhwang/workbranch/commit/cb198191b71f5bd0128cca94ea3bbcb3a59046bc))

## [2.37.0](https://github.com/tkhwang/workbranch/compare/v2.36.0...v2.37.0) (2026-10-16)


### Features

* **docs:** 화면보호기 대시보드에 대한 문서 추가하기 ([cc84a7e](https://github.com/tkhwang/workbranch/commit/cc84a7e39bcacdcfcffdcc5b71ef1924d4b97fd4))


### Bug Fixes

* **docs:** clarify screensaver lock fallback and verification ([89b55e0](https://github.com/tkhwang/workbranch/commit/89b55e0d539494dc37fa4665817090f666629493))

## [2.36.0](https://github.com/tkhwang/workbranch/compare/v2.35.0...v2.36.0) (2026-10-16)


### Features

* **companion:** implement screen saver feature ([36f80ab](https://github.com/tkhwang/workbranch/commit/36f80ab9b044b0069a8c038659d1d20448ba435a))
* **dashboard:** 대시보드 메뉴 추가 및 화면 보호기 기능 구현하기 ([00ac05e](https://github.com/tkhwang/workbranch/commit/00ac05e81db5cc0864dfda6bdc7f5e6974d48961))

## [2.35.0](https://github.com/tkhwang/workbranch/compare/v2.34.0...v2.35.0) (2026-10-13)


### Features

* **cli:** update --autostash 기능 구현하기 ([b1cff3c](https://github.com/tkhwang/workbranch/commit/b1cff3ce1b3b64ec866d6e91bd7270477e03d244))
* **docs:** update README와 사용법 문서에 --autostash 설명 추가하기 ([4827bd5](https://github.com/tkhwang/workbranch/commit/4827bd5a71afc6b4687f734c5ba98c0dac82ec18))


### Bug Fixes

* **update:** keep rebase preflight side-effect free and protect local files ([4335aa7](https://github.com/tkhwang/workbranch/commit/4335aa79e3ca568eca23d9fe563abed4ce20e6a3))

## [2.34.0](https://github.com/tkhwang/workbranch/compare/v2.33.0...v2.34.0) (2026-10-12)


### Features

* **ide:** add tern and zed support ([621887b](https://github.com/tkhwang/workbranch/commit/621887b9b96778c12806724966620d60f496c9c9))
* **ide:** add tern and zed support ([9c9a52c](https://github.com/tkhwang/workbranch/commit/9c9a52c40b15c752554a662a1f7d022d05f50caf))


### Bug Fixes

* **stash:** preserve external files and isolate branch refs ([b07228c](https://github.com/tkhwang/workbranch/commit/b07228c85c5e53d0f3baa814b966648c0f43413a))
* **stash:** prevent external file deletion and branch ref collisions ([8460f22](https://github.com/tkhwang/workbranch/commit/8460f2291981e8fb04ac41682b47618680f72c56))

## [2.33.0](https://github.com/tkhwang/workbranch/compare/v2.32.0...v2.33.0) (2026-10-08)


### Features

* **menubar:** clarify usage units and labels ([f014dfd](https://github.com/tkhwang/workbranch/commit/f014dfd65acdb19b1d4cc764c0340fad3c55fded))

## [2.32.0](https://github.com/tkhwang/workbranch/compare/v2.31.0...v2.32.0) (2026-10-07)


### Features

* **usage:** update live claude limits explanation ([fcdc354](https://github.com/tkhwang/workbranch/commit/fcdc3541649f3683d768f8bee5e0554090b5aeda))

## [2.31.0](https://github.com/tkhwang/workbranch/compare/v2.30.0...v2.31.0) (2026-10-07)


### Features

* **stash:** add branch-scoped stash command ([3b15ebb](https://github.com/tkhwang/workbranch/commit/3b15ebbbecab83ccf60aab4436b61a5654a41f03))
* **stash:** add branch-scoped stash command ([6a95727](https://github.com/tkhwang/workbranch/commit/6a95727edbfa9aa2c9ef7cd8e1809af7ab5f503f))

## [2.30.0](https://github.com/tkhwang/workbranch/compare/v2.29.0...v2.30.0) (2026-10-07)


### Features

* **settings:** add menu bar display options ([5ded6ea](https://github.com/tkhwang/workbranch/commit/5ded6ea350b2088bb882042b4a6a31c07521e832))
* **settings:** add menu bar display options ([32f0861](https://github.com/tkhwang/workbranch/commit/32f0861f0472a70f43f25ef96f833eb936b7cdb4)), closes [#1007](https://github.com/tkhwang/workbranch/issues/1007)


### Bug Fixes

* **store:** prevent write lock on initialized db ([b715e37](https://github.com/tkhwang/workbranch/commit/b715e3766893c8eb00acbab42b3dedb5e4caf4cf))

## [2.29.0](https://github.com/tkhwang/workbranch/compare/v2.28.0...v2.29.0) (2026-10-07)


### Features

* **usage:** rename activity to usage for clarity ([5c2da99](https://github.com/tkhwang/workbranch/commit/5c2da99c6deca08835f80272c8328b5d72d42aa5))
* **usage:** rename activity to usage for clarity ([f159b95](https://github.com/tkhwang/workbranch/commit/f159b95dd5ce7678a3c83366815863aeb6124c31))

## [2.28.0](https://github.com/tkhwang/workbranch/compare/v2.27.0...v2.28.0) (2026-10-05)


### Features

* **ui:** enhance setup and action feedback ([7c5d1de](https://github.com/tkhwang/workbranch/commit/7c5d1de0452c18c165a488cede1d46ec76e2d293))
* **ui:** enhance setup and action feedback ([955ce18](https://github.com/tkhwang/workbranch/commit/955ce1892b0910f4824f255e69197cd9f6aceb95))

## [2.27.0](https://github.com/tkhwang/workbranch/compare/v2.26.0...v2.27.0) (2026-10-05)


### Features

* **update:** add update check and apply functionality ([afb3735](https://github.com/tkhwang/workbranch/commit/afb3735746466d57765f10720b8bcc6e5e62ea73))
* **update:** add update check and apply functionality ([890e16d](https://github.com/tkhwang/workbranch/commit/890e16d3b7acfc65decef943a01bbf87990e4a36)), closes [#234](https://github.com/tkhwang/workbranch/issues/234)

## [2.26.0](https://github.com/tkhwang/workbranch/compare/v2.25.1...v2.26.0) (2026-10-05)


### Features

* **ui:** update companion ui design ([f7e128c](https://github.com/tkhwang/workbranch/commit/f7e128c1f7d75197d13a90fbbe0d08f203d1b3f0))
* **ui:** update companion ui design ([8609059](https://github.com/tkhwang/workbranch/commit/8609059a3b7c477eb028aea9215479b354edaa4b))

## [2.25.1](https://github.com/tkhwang/workbranch/compare/v2.25.0...v2.25.1) (2026-10-05)


### Bug Fixes

* **hooks:** handle stale provider registrations ([d36c289](https://github.com/tkhwang/workbranch/commit/d36c289db3a9ba32a136ef3da7b33af0715406c1))
* **hooks:** handle stale provider registrations ([2b4357c](https://github.com/tkhwang/workbranch/commit/2b4357c803ed628a7bba2f92c0f3eadbbe34469f))

## [2.25.0](https://github.com/tkhwang/workbranch/compare/v2.24.0...v2.25.0) (2026-10-04)


### Features

* **agent-runtime:** add initial agent runtime ([19f1689](https://github.com/tkhwang/workbranch/commit/19f16891e2bfe5ad7250eb6d54f5c39ddac76bff))
* **agent-runtime:** add initial agent runtime ([3a35216](https://github.com/tkhwang/workbranch/commit/3a35216b099d666178cc92ba9c92eec60f5469a4))


### Bug Fixes

* **runtime:** address PR review safety and compatibility findings ([0f0eaaf](https://github.com/tkhwang/workbranch/commit/0f0eaafa29b1e64ac5a6999e7150ee451a666800))
* **runtime:** improve secret redaction test clarity ([afc090a](https://github.com/tkhwang/workbranch/commit/afc090a1429476e56ccecc2fcb0ad2f76b5aa3ba))

## [2.24.0](https://github.com/tkhwang/workbranch/compare/v2.23.0...v2.24.0) (2026-09-22)


### Features

* **design:** update design for weekly limit gauge ([5699b28](https://github.com/tkhwang/workbranch/commit/5699b28d1453bc7ed01381ed7412a9e81fa8dc2a))
* **design:** update design for weekly limit gauge ([cc919e7](https://github.com/tkhwang/workbranch/commit/cc919e77cc0b7ae6da62fbfc0ec238a2c0a384b7))

## [2.23.0](https://github.com/tkhwang/workbranch/compare/v2.22.0...v2.23.0) (2026-09-11)


### Features

* **cli:** support bundled ide cli for focus ([924a039](https://github.com/tkhwang/workbranch/commit/924a039357ea7303d7b3e4973423f0036f31ab5e))
* **cli:** support bundled ide cli for focus ([c8b56c5](https://github.com/tkhwang/workbranch/commit/c8b56c59d2d4533095ab1fc80f74fe0f273583c1))


### Bug Fixes

* **cli:** normalize lsappinfo asn for sonoma ([68b172b](https://github.com/tkhwang/workbranch/commit/68b172b489529831a0c734773cd29dfa30b42995))

## [2.22.0](https://github.com/tkhwang/workbranch/compare/v2.21.0...v2.22.0) (2026-09-08)


### Features

* **design:** update status view design document ([bf81d89](https://github.com/tkhwang/workbranch/commit/bf81d898bf764687e34409227eb388cad55cea1e))
* **list:** add base repo status to list --json ([939836d](https://github.com/tkhwang/workbranch/commit/939836db177c20f30b91601768e6e62c75afa270))
* **ui:** update status check UI ([f48b6ec](https://github.com/tkhwang/workbranch/commit/f48b6ec48114175d42c5c09a64dab73ffa2a14c3))

## [2.21.0](https://github.com/tkhwang/workbranch/compare/v2.20.0...v2.21.0) (2026-09-04)


### Features

* **task:** add one-line summary for tasks ([a11b666](https://github.com/tkhwang/workbranch/commit/a11b666e6499cdd31bb055cd5fee7d1db8032b47))
* **task:** add one-line summary for tasks ([c1cae7d](https://github.com/tkhwang/workbranch/commit/c1cae7d54499223f371ef3385abdbbc55918e3aa))


### Bug Fixes

* **companion:** align stage view review contracts ([33d74e9](https://github.com/tkhwang/workbranch/commit/33d74e9de678810de97fa23b9bd42e6735c457a5))
* **release:** revert accidental version bump ([8c145d4](https://github.com/tkhwang/workbranch/commit/8c145d470cba9a785f9b01c876008f52ea4a876c))
* **task:** address PR review feedback ([54771b1](https://github.com/tkhwang/workbranch/commit/54771b14ef475057f5e0d0c15bb964a5de2aa21a))

## [2.20.0](https://github.com/tkhwang/workbranch/compare/v2.19.1...v2.20.0) (2026-08-31)


### Features

* **task:** add one-line summary for tasks ([a11b666](https://github.com/tkhwang/workbranch/commit/a11b666e6499cdd31bb055cd5fee7d1db8032b47))
* **task:** add one-line summary for tasks ([c1cae7d](https://github.com/tkhwang/workbranch/commit/c1cae7d54499223f371ef3385abdbbc55918e3aa))


### Bug Fixes

* **companion:** align stage view review contracts ([33d74e9](https://github.com/tkhwang/workbranch/commit/33d74e9de678810de97fa23b9bd42e6735c457a5))
* **release:** revert accidental version bump ([8c145d4](https://github.com/tkhwang/workbranch/commit/8c145d470cba9a785f9b01c876008f52ea4a876c))
* **task:** address PR review feedback ([54771b1](https://github.com/tkhwang/workbranch/commit/54771b14ef475057f5e0d0c15bb964a5de2aa21a))

## [2.19.1](https://github.com/tkhwang/workbranch/compare/v2.19.0...v2.19.1) (2026-08-25)


### Bug Fixes

* **release:** correct release-please exclude paths ([63ba2d1](https://github.com/tkhwang/workbranch/commit/63ba2d18ed004b1a8f1e866fef9a00227b0e88c1))

## [2.19.0](https://github.com/tkhwang/workbranch/compare/v2.18.0...v2.19.0) (2026-08-24)


### Features

* **design:** update UI ([b937412](https://github.com/tkhwang/workbranch/commit/b9374122a60d1b248693d85b8dc2cb05c53fda79))
* **design:** update UI ([5877cd7](https://github.com/tkhwang/workbranch/commit/5877cd7a3afeb747f13c2ecf6d384e0e12360448))


### Bug Fixes

* **companion:** refine responsive repository controls ([bacc034](https://github.com/tkhwang/workbranch/commit/bacc034884dc698d76d3b8513a57ba51c439189d))

## [2.18.0](https://github.com/tkhwang/workbranch/compare/v2.17.0...v2.18.0) (2026-08-22)


### Features

* **companion:** rename board to matrix for task view ([2bd0b0f](https://github.com/tkhwang/workbranch/commit/2bd0b0f6214647568d36532c2c4a719fd48d5bd1))
* **companion:** rename board to matrix for task view ([02de85c](https://github.com/tkhwang/workbranch/commit/02de85cfcbe8fb4bf9e7f927fe022602083afc0b))


### Bug Fixes

* **ui:** export othertaskrow and update tests ([dbfa7f0](https://github.com/tkhwang/workbranch/commit/dbfa7f075aeca8950d423a9dd703b82569a78bf5))

## [2.17.0](https://github.com/tkhwang/workbranch/compare/v2.16.0...v2.17.0) (2026-08-20)


### Features

* **feature:** refine product goals and content hierarchy ([0e0dce8](https://github.com/tkhwang/workbranch/commit/0e0dce827b930654e6a079c95e61276a3bcbb2f2))
* **feature:** refine product goals and content hierarchy ([e5802f3](https://github.com/tkhwang/workbranch/commit/e5802f3e07d317ce460ea920cebc2a1994aa7078))


### Bug Fixes

* **cli:** configure git user for tests ([ae73d7a](https://github.com/tkhwang/workbranch/commit/ae73d7a878f796a20b57283979e794b3e7304c75))

## [2.16.0](https://github.com/tkhwang/workbranch/compare/v2.15.0...v2.16.0) (2026-08-19)


### Features

* **branding:** update application logos and hero image ([2f86b2c](https://github.com/tkhwang/workbranch/commit/2f86b2c1918647e15ba913ec62455d04ecbe17e5))
* **branding:** update application logos and hero image ([51f254d](https://github.com/tkhwang/workbranch/commit/51f254da1561b2289ccadc081305206b26b174b4))
* **status:** improve diverged task status reporting ([e387707](https://github.com/tkhwang/workbranch/commit/e3877074a0f78e2dc254bdf8fff5fa23b880db69))
* **status:** improve diverged task status reporting ([4d5ffe4](https://github.com/tkhwang/workbranch/commit/4d5ffe4b856e13bb9da16b80431b8de1469144d8))

## [2.15.0](https://github.com/tkhwang/workbranch/compare/v2.14.0...v2.15.0) (2026-08-18)


### Features

* **func:** implement lauch IME on double click in stage view box ([aa48612](https://github.com/tkhwang/workbranch/commit/aa4861296e792165b133e563e5a2efda5ddf8b22))
* **func:** implement lauch IME on double click in stage view box ([a11a7e7](https://github.com/tkhwang/workbranch/commit/a11a7e7422a54f5da7f924e3a7a49ef5dae3fa03))

## [2.14.0](https://github.com/tkhwang/workbranch/compare/v2.13.0...v2.14.0) (2026-08-17)


### Features

* **stage-board:** update header and card details ([69f9ba9](https://github.com/tkhwang/workbranch/commit/69f9ba994bffe3174675e0f83f5e0d7cf4bc444f))
* **stage-board:** update header and card details ([cc6337b](https://github.com/tkhwang/workbranch/commit/cc6337b3da97d2087dee5b926312af97c60b1a2b)), closes [#456](https://github.com/tkhwang/workbranch/issues/456)


### Bug Fixes

* **stage-board:** align header grid and labels ([f2f27ca](https://github.com/tkhwang/workbranch/commit/f2f27ca0d0230b2eb32204018153ea9e52b93b5c))
* **stage-board:** preserve macOS 13 grid alignment ([0bd2a76](https://github.com/tkhwang/workbranch/commit/0bd2a76c6ed48a6935832d5bd27645e63f8cb7f5))

## [2.13.0](https://github.com/tkhwang/workbranch/compare/v2.12.0...v2.13.0) (2026-08-16)


### Features

* **design:** implementnew stage viewer concept ([bb2423b](https://github.com/tkhwang/workbranch/commit/bb2423b40c684e99896467e5443ce4abcff44daf))
* **design:** implementnew stage viewer concept ([22b833a](https://github.com/tkhwang/workbranch/commit/22b833ae49a171110d44532a49e557279b6aec9d))


### Bug Fixes

* **companion:** preserve repository metadata width ([a63c4e8](https://github.com/tkhwang/workbranch/commit/a63c4e8f2c655040c4b7ab9ef68265b53a463a49))
* **task-state:** clarify blocked lifecycle ([b79775d](https://github.com/tkhwang/workbranch/commit/b79775d53751d66f429ca9c1cd1f85ef8f4d75be))

## [2.12.0](https://github.com/tkhwang/workbranch/compare/v2.11.0...v2.12.0) (2026-07-24)


### Features

* **ui:** update companion ui ([05e6eca](https://github.com/tkhwang/workbranch/commit/05e6eca1d431f8c47e1733c02c454151a8a63812))
* **ui:** update companion ui ([9818046](https://github.com/tkhwang/workbranch/commit/981804658a758f81ff9d3a41a897f900ee8b556c))

## [2.11.0](https://github.com/tkhwang/workbranch/compare/v2.10.1...v2.11.0) (2026-07-22)


### Features

* **companion/ui:** update ui design specification ([3cdb018](https://github.com/tkhwang/workbranch/commit/3cdb0181fe2ddcb743de0ec1b3253aabc62395c8))
* **companion/ui:** update ui design specification ([ed0cdfe](https://github.com/tkhwang/workbranch/commit/ed0cdfe53eacbacb1668c0e682e6c64028c83bc9))


### Bug Fixes

* **ui:** update settings panel and header text ([fcc068b](https://github.com/tkhwang/workbranch/commit/fcc068bad16f353517b2ce2e05d748c3703341e1))

## [2.10.1](https://github.com/tkhwang/workbranch/compare/v2.10.0...v2.10.1) (2026-07-08)


### Bug Fixes

* **activity:** prevent ui flicker on silent reload ([d54d87d](https://github.com/tkhwang/workbranch/commit/d54d87dc3114b4bab26ebf2086976d068af0c86e))
* **activity:** prevent ui flicker on silent reload ([0b3814e](https://github.com/tkhwang/workbranch/commit/0b3814e9029a10d5c0b26c47d3638fcc062af569)), closes [#0042](https://github.com/tkhwang/workbranch/issues/0042)

## [2.10.0](https://github.com/tkhwang/workbranch/compare/v2.9.0...v2.10.0) (2026-07-05)


### Features

* **activity:** coalesce calendar display sessions ([e43e656](https://github.com/tkhwang/workbranch/commit/e43e6565e5b162a51d121f97cb2ede3a534bedc3))
* **calendar:** improve session display and lane assignment ([0323509](https://github.com/tkhwang/workbranch/commit/032350901dec4028f24ddddc4572dd834002032b))
* **companion:** activity display ([32775f6](https://github.com/tkhwang/workbranch/commit/32775f69b0c18ffa26eb9fe71d6d793f99caa6d0))
* **companion:** add activity timeline to companion ([e5715a6](https://github.com/tkhwang/workbranch/commit/e5715a616eff58daba3a1acb6f5dbb07ad4656d4))


### Bug Fixes

* **activity:** improve session coalescing logic ([abe9b2a](https://github.com/tkhwang/workbranch/commit/abe9b2a659ffa6528a0f698a5ec2c23b13b21da9))
* **companion:** clarify companion activity view source ([ff7e99c](https://github.com/tkhwang/workbranch/commit/ff7e99cca4c32db6aed8298f9487278b619b1b80)), closes [#123](https://github.com/tkhwang/workbranch/issues/123)

## [2.9.0](https://github.com/tkhwang/workbranch/compare/v2.8.0...v2.9.0) (2026-07-02)


### Features

* **config:** improve repo setup prompt ([d74a3c7](https://github.com/tkhwang/workbranch/commit/d74a3c78eef9db2c19491ddd4ab4310b9c3c97b5))
* **config:** improve repo setup prompt ([f09d215](https://github.com/tkhwang/workbranch/commit/f09d2151ea3aacef7895328418ed8abf59fcb391))

## [2.8.0](https://github.com/tkhwang/workbranch/compare/v2.7.0...v2.8.0) (2026-06-27)


### Features

* **add:** support parent feature branch base ([1d99c80](https://github.com/tkhwang/workbranch/commit/1d99c80be7312ce0a08cf5fe564ccec7f00ca392))
* **add:** support parent feature branch base ([ef090d6](https://github.com/tkhwang/workbranch/commit/ef090d6ee67abe9deb783fdc6be3ee1b8705f181))

## [2.7.0](https://github.com/tkhwang/workbranch/compare/v2.6.0...v2.7.0) (2026-06-22)


### Features

* **design:** simplify color theme settings ([8ce657e](https://github.com/tkhwang/workbranch/commit/8ce657eb864acfe9be04f7909d749191baab2f6b))
* **design:** simplify color theme settings ([20b83a1](https://github.com/tkhwang/workbranch/commit/20b83a1f3e8b126f6b2de8e49093a702b7b3b0d4))
* **ui:** display visible error alerts for operations ([2680b54](https://github.com/tkhwang/workbranch/commit/2680b54492f134827ced7576c315aad2c3b80876))

## [2.6.0](https://github.com/tkhwang/workbranch/compare/v2.5.2...v2.6.0) (2026-06-21)


### Features

* **design:** update companion design document ([fd45f6a](https://github.com/tkhwang/workbranch/commit/fd45f6adfe73577eb7c75875dbaf8521ee1e21f1))
* **design:** update companion design document ([5526cc8](https://github.com/tkhwang/workbranch/commit/5526cc856d1f9863d1d9cf9f154e704ebd2d4005))


### Bug Fixes

* **release:** remove release-please markers from cargo.lock ([89414a8](https://github.com/tkhwang/workbranch/commit/89414a8ab844e69a53f1aa3efefc06017ca4020e))

## [2.5.2](https://github.com/tkhwang/workbranch/compare/v2.5.1...v2.5.2) (2026-06-21)


### Bug Fixes

* **styles:** add color-mix support for button backgrounds ([957e73a](https://github.com/tkhwang/workbranch/commit/957e73a6c7f0ce63ec5c000c075a87b8fe9e438b))

## [2.5.1](https://github.com/tkhwang/workbranch/compare/v2.5.0...v2.5.1) (2026-06-20)


### Bug Fixes

* **ui:** improve accessibility of toolbar and navigation ([7064efb](https://github.com/tkhwang/workbranch/commit/7064efb168a8d45be6d5c4b33ccda98dae6d3242))

## [2.5.0](https://github.com/tkhwang/workbranch/compare/v2.4.1...v2.5.0) (2026-06-19)


### Features

* **app:** add quit_app command and remove tray menu ([282eb42](https://github.com/tkhwang/workbranch/commit/282eb42059b7425f0c9e149b7e7bab1becb2e311))
* **design:** refine visual language and component details ([282eb42](https://github.com/tkhwang/workbranch/commit/282eb42059b7425f0c9e149b7e7bab1becb2e311))
* **ui:** update UI ([15f9990](https://github.com/tkhwang/workbranch/commit/15f9990948bb54dacd835da1e07b1051393baf8b))


### Bug Fixes

* **cli:** handle eof on archive prompt ([ef8f484](https://github.com/tkhwang/workbranch/commit/ef8f484522366b2b07d0d9c2e3ad9b368838c17d))
* **cli:** improve prompt clarity and defaults ([f09246a](https://github.com/tkhwang/workbranch/commit/f09246ab50347485bda9f8849aea626128352ef5))
* **companion:** prevent click gate consumption on middle click ([ef8f484](https://github.com/tkhwang/workbranch/commit/ef8f484522366b2b07d0d9c2e3ad9b368838c17d))
* **companion:** update task expansion and font family ([de82c21](https://github.com/tkhwang/workbranch/commit/de82c217f8cb5af49a6d00e2d911ad2d8396d3bd))

## [2.4.1](https://github.com/tkhwang/workbranch/compare/v2.4.0...v2.4.1) (2026-06-19)


### Bug Fixes

* **companion:** update paths and release markers ([2c01e8d](https://github.com/tkhwang/workbranch/commit/2c01e8d5d10ee4e2fe91267f2cf45c51173a1233))

## [2.4.0](https://github.com/tkhwang/workbranch/compare/v2.3.0...v2.4.0) (2026-06-18)


### Features

* **design:** refine hud design and skip temp registry paths ([824e01c](https://github.com/tkhwang/workbranch/commit/824e01c6f876ddad6f7277e4f264243ba1b3ab3f))
* **design:** refine hud design and skip temp registry paths ([f4e9ec4](https://github.com/tkhwang/workbranch/commit/f4e9ec4ecf30e77e39b2927db8d085347ebbff63))


### Bug Fixes

* **registry:** improve temp path handling and messaging ([c3ec6ac](https://github.com/tkhwang/workbranch/commit/c3ec6acb96925ba1c39a3e846b4e1d3419d306ec))

## [2.3.0](https://github.com/tkhwang/workbranch/compare/v2.2.0...v2.3.0) (2026-06-18)


### Features

* **design:** update companion design for terminal HUD ([ff92672](https://github.com/tkhwang/workbranch/commit/ff9267211889f2621e20a63157b310a0d49b1f77))
* **design:** update companion design for terminal HUD ([cf82685](https://github.com/tkhwang/workbranch/commit/cf82685c92398438df13053e5b6a91cc9335324b))
* **release:** add release marker sync script ([00c8565](https://github.com/tkhwang/workbranch/commit/00c856557a05d833a62b339d0ad4a744dd03c156))


### Bug Fixes

* update sync-release-markers to support CRLF line endings and improve test robustness ([d6e4d40](https://github.com/tkhwang/workbranch/commit/d6e4d407c79f5be87d7c1e8be20adb4b7c760ff2))

## [2.2.0](https://github.com/tkhwang/workbranch/compare/v2.1.1...v2.2.0) (2026-06-17)


### Features

* **ui:** redesign companion app layout and summary ([24f4d51](https://github.com/tkhwang/workbranch/commit/24f4d51aff27da9b278e786f1eb3018401e72df1))
* **ui:** redesign companion app layout and summary ([cae49ca](https://github.com/tkhwang/workbranch/commit/cae49caded059a79be694c27263f14b2e5a81d7b))


### Bug Fixes

* add error prefix to Cargo.lock version validation message ([4186fbd](https://github.com/tkhwang/workbranch/commit/4186fbd4f972595a99a128b4457060e2e43e0b02))
* revert version to 2.1.1, add DESIGN.md to release-please, and update Cargo.lock handling ([da77323](https://github.com/tkhwang/workbranch/commit/da773235f91a363fc1a5f2d917fa44e779637322))

## [2.1.1](https://github.com/tkhwang/workbranch/compare/v2.1.0...v2.1.1) (2026-06-17)


### Bug Fixes

* **homebrew:** update bump workflow for cli layout ([549ece2](https://github.com/tkhwang/workbranch/commit/549ece2360201f6eb36f49d19e389bf0ac094677))
* **homebrew:** update bump workflow for cli layout ([b58b78d](https://github.com/tkhwang/workbranch/commit/b58b78dbe0c05a44d63fb99170129c002b088d2c))

## [2.1.0](https://github.com/tkhwang/workbranch/compare/v2.0.1...v2.1.0) (2026-06-17)


### Features

* **doctor:** add brief format checks and fixes ([28a6211](https://github.com/tkhwang/workbranch/commit/28a62115481b3c80971a2bc014463833eda8fc5f))


### Bug Fixes

* **doctor:** improve brief parsing and reporting ([8e487f9](https://github.com/tkhwang/workbranch/commit/8e487f99702217b1ada96abab121856082cf8ca5))

## [2.0.1](https://github.com/tkhwang/workbranch/compare/v2.0.0...v2.0.1) (2026-06-17)


### Bug Fixes

* **ui:** add Cargo.lock version tracking to release-please configuration ([8d58b43](https://github.com/tkhwang/workbranch/commit/8d58b43c42234703d09eb005e3f2b34671848985))

## [2.0.0](https://github.com/tkhwang/workbranch/compare/v1.26.1...v2.0.0) (2026-06-17)


### ⚠ BREAKING CHANGES

* **design:** Visual design and color palette have been significantly altered. While no functional changes, the aesthetic is substantially different.

### Features

* **ui:** use DESIGN.md and update companion UI ([de04273](https://github.com/tkhwang/workbranch/commit/de042733e9eeb9a15981901280d464bbb776a0c0))


### Bug Fixes

* **watch_filter:** handle empty path events correctly ([0a6e91a](https://github.com/tkhwang/workbranch/commit/0a6e91a52d9edc71614076faf0c0917e06e7c68b))
* **watcher:** correctly filter ignored paths ([d25c758](https://github.com/tkhwang/workbranch/commit/d25c758826549c23ce6101844056e76fbd02c5d3)), closes [#123](https://github.com/tkhwang/workbranch/issues/123)


### Code Refactoring

* **design:** update design principles to Raycast-like aesthetic ([e3a3788](https://github.com/tkhwang/workbranch/commit/e3a3788e24306c1b09b7df70640c1d9691ff5488))

## [1.26.1](https://github.com/tkhwang/workbranch/compare/v1.26.0...v1.26.1) (2026-06-16)


### Bug Fixes

* **release:** ensure companion cask quits app on upgrade ([b4d8c36](https://github.com/tkhwang/workbranch/commit/b4d8c368792c19464a3d08691c6b3cc07cabe1ab))
* **release:** ensure companion cask quits app on upgrade ([0a6fff8](https://github.com/tkhwang/workbranch/commit/0a6fff8a4029757df52ca819032582a1dccb8a06))

## [1.26.0](https://github.com/tkhwang/workbranch/compare/v1.25.0...v1.26.0) (2026-06-16)


### Features

* **ci:** update ci workflows for monorepo structure ([b9fa7e9](https://github.com/tkhwang/workbranch/commit/b9fa7e9bc3f3f205f1a96931a3a14a71dbc08135))
* **ci:** update ci workflows for monorepo structure ([7885c1a](https://github.com/tkhwang/workbranch/commit/7885c1ae4c68de1b8a6b2c05fe2faf010765a401))
* **ci:** update ci workflows for monorepo structure and refactor to use rust and react.js ([7489506](https://github.com/tkhwang/workbranch/commit/7489506233cb1d1dd8f1014c6622cabf01b6bbfd))
* **companion:** add activity store and universal build ([3b510c8](https://github.com/tkhwang/workbranch/commit/3b510c8902454959acfb2faa4597d7087fa054f5))
* **tauri:** add tauri app icons and update gitignore ([169c442](https://github.com/tkhwang/workbranch/commit/169c4424093497449cfcffb5dd2b250545329608))

## [1.25.0](https://github.com/tkhwang/workbranch/compare/v1.24.1...v1.25.0) (2026-06-16)


### Features

* **plan:** standardize plan title and splits into steps ([4c10bd3](https://github.com/tkhwang/workbranch/commit/4c10bd3701d6a12f9f82205fab48f997be5a8749))
* **plan:** standardize plan title and splits into steps ([9e7b3e1](https://github.com/tkhwang/workbranch/commit/9e7b3e10f21c62de9aa7aa3d0f86b72fc1993394))


### Bug Fixes

* **archive:** ensure only one status line in archived plan ([0b2fe34](https://github.com/tkhwang/workbranch/commit/0b2fe344f5b2233eda35a203f2fc167535a51a02))
* **completion:** quote "done" argument in archive_current_plan and cmd_complete_commands ([1e600e6](https://github.com/tkhwang/workbranch/commit/1e600e6b3dd4e184275ba6c925ce51b56ef73b12))

## [1.24.1](https://github.com/tkhwang/workbranch/compare/v1.24.0...v1.24.1) (2026-06-15)


### Bug Fixes

* fix some bug ([45d6b8c](https://github.com/tkhwang/workbranch/commit/45d6b8c40d23a00eca3161c8ac83dc2409082688))

## [1.24.0](https://github.com/tkhwang/workbranch/compare/v1.23.0...v1.24.0) (2026-06-15)


### Features

* display done plan and step better ([28fbeef](https://github.com/tkhwang/workbranch/commit/28fbeef5c33d1747bc041eb01e7be0c1507f414f))
* update activity report description ([9709946](https://github.com/tkhwang/workbranch/commit/970994679a08a840d7ba89326e8939a791b3a185))

## [1.23.0](https://github.com/tkhwang/workbranch/compare/v1.22.0...v1.23.0) (2026-06-15)


### Features

* **companion:** add plan-based task progress tracking ([2a486f7](https://github.com/tkhwang/workbranch/commit/2a486f7faaabaa35a78182fcb9e6d9594d772d68))
* **companion:** add plan-based task progress tracking ([99324a4](https://github.com/tkhwang/workbranch/commit/99324a48ba71bf02bd4f48f946f06d123d0c5260))


### Bug Fixes

* **task-state:** rename count variables for clarity ([7c71656](https://github.com/tkhwang/workbranch/commit/7c716561abaf423edc15684aa4610561325d403e))
* update plan structure and companion app data ([bc994c9](https://github.com/tkhwang/workbranch/commit/bc994c9d1c378d0fcdd0c76c5c11b7ac0d989f05))

## [1.22.0](https://github.com/tkhwang/workbranch/compare/v1.21.0...v1.22.0) (2026-06-14)


### Features

* implement activity report feature ([a0f18f1](https://github.com/tkhwang/workbranch/commit/a0f18f1d0a105d4b2b92daf721fd8f4b1b865cf4))
* implement activity report feature ([1760a0b](https://github.com/tkhwang/workbranch/commit/1760a0be76d5af81d833944dbc9b7a0e6771a335))


### Bug Fixes

* **activityevent:** handle same-second task updates ([d925312](https://github.com/tkhwang/workbranch/commit/d92531221572181bc16534b9444047fa29552242))
* **activity:** improve report filtering and rollup logic ([75b1162](https://github.com/tkhwang/workbranch/commit/75b11626519b04772cf81e4c2a98b10bb764ce70))

## [1.21.0](https://github.com/tkhwang/workbranch/compare/v1.20.0...v1.21.0) (2026-06-14)


### Features

* **companion:** add launch at login setting ([63f1bf5](https://github.com/tkhwang/workbranch/commit/63f1bf57da12ca79ebc575235e78b2bbfbffe47e))
* **companion:** add launch at login setting ([3f80b4e](https://github.com/tkhwang/workbranch/commit/3f80b4eb35a09d7f7c4a6a4d08a7a9507c329b20))

## [1.20.0](https://github.com/tkhwang/workbranch/compare/v1.19.0...v1.20.0) (2026-06-14)


### Features

* update task status values and companion config ([9529c3f](https://github.com/tkhwang/workbranch/commit/9529c3fda5314f2f0ce300acbfa03af434fb0ceb))
* update task status values and companion config ([99adbbe](https://github.com/tkhwang/workbranch/commit/99adbbefe027574a97bd5adc2b478b07d91c2445))

## [1.19.0](https://github.com/tkhwang/workbranch/compare/v1.18.0...v1.19.0) (2026-06-14)


### Features

* **companion:** add status read markers and language presets ([3c4583c](https://github.com/tkhwang/workbranch/commit/3c4583c24a59e638f10909438453ca614ae426ab))
* **companion:** add status read markers and language presets ([1c1242a](https://github.com/tkhwang/workbranch/commit/1c1242a6b02d848977be6d196862c5ba6120f9bf))

## [1.18.0](https://github.com/tkhwang/workbranch/compare/v1.17.0...v1.18.0) (2026-06-14)


### Features

* **command:** clarify task workspace structure and usage ([69d7733](https://github.com/tkhwang/workbranch/commit/69d7733db0d506d6ee9192995d4ef150edc86656))
* **command:** clarify task workspace structure and usage ([a81fdf6](https://github.com/tkhwang/workbranch/commit/a81fdf660cc60c831677fb2b7b543b19e3c0e9c2))


### Bug Fixes

* **config:** add shellcheck disable for optional argument ([2166c6c](https://github.com/tkhwang/workbranch/commit/2166c6c703a6fe2eaea47d9308aa5c02d48c1305))

## [1.17.0](https://github.com/tkhwang/workbranch/compare/v1.16.0...v1.17.0) (2026-06-13)


### Features

* **companion:** add app icon and notarization status ([984ee3e](https://github.com/tkhwang/workbranch/commit/984ee3e4206ce045dbc0a861376fe010f599c4c2)), closes [#456](https://github.com/tkhwang/workbranch/issues/456)


### Bug Fixes

* **companion:** update companion signin, notarization docs and add app icon ([fc05c94](https://github.com/tkhwang/workbranch/commit/fc05c940bb45745ba670eabed2dc643a8994d3c0))
* **release:** update companion signing and notarization docs ([a12d32d](https://github.com/tkhwang/workbranch/commit/a12d32da25352a3947b986afadf97d642f86b84e))

## [1.16.0](https://github.com/tkhwang/workbranch/compare/v1.15.0...v1.16.0) (2026-06-13)


### Features

* **companion:** add project registry and task checklist json ([c9642ea](https://github.com/tkhwang/workbranch/commit/c9642eae04a209dcbe8afd28185eb25a0f087381))
* **companion:** add project registry and task checklist json ([0539b7b](https://github.com/tkhwang/workbranch/commit/0539b7b71e519fe226a2c259f6fce91900ac823e))
* **registry:** add file locking to companion registry operations ([39458f8](https://github.com/tkhwang/workbranch/commit/39458f84121f5584d0ce7c4ad4caa34b0f59384b))


### Bug Fixes

* **test:** configure git user for detached head test ([b8bb6cd](https://github.com/tkhwang/workbranch/commit/b8bb6cd4f2d45802e9c0dd23ef1c0ded3a4aef08))

## [1.15.0](https://github.com/tkhwang/workbranch/compare/v1.14.0...v1.15.0) (2026-06-12)


### Features

* implement companion app release cipeline ([a657142](https://github.com/tkhwang/workbranch/commit/a657142454e004a82c3c3f0fb85727c93e35401d))

## [1.14.0](https://github.com/tkhwang/workbranch/compare/v1.13.0...v1.14.0) (2026-06-12)


### Features

* **companion:** add initial macOS menu bar app ([81fbbcd](https://github.com/tkhwang/workbranch/commit/81fbbcda1bd9156f128468026c80e3041883634a)), closes [#0018](https://github.com/tkhwang/workbranch/issues/0018)
* implement mac menubar companion app ([7fa68b5](https://github.com/tkhwang/workbranch/commit/7fa68b5b55ffc29d1d749aad0d765d7ebc99654e))

## [1.13.0](https://github.com/tkhwang/workbranch/compare/v1.12.0...v1.13.0) (2026-06-12)


### Features

* **companion:** add task brief and notification commands ([58ca382](https://github.com/tkhwang/workbranch/commit/58ca382114dce701b61bace1ce519474288b4157)), closes [#123](https://github.com/tkhwang/workbranch/issues/123)
* implement data sharing for  menu bar companion integration ([cf5915b](https://github.com/tkhwang/workbranch/commit/cf5915b4279136264f0d82535280bf889e6690ec))
* **memo:** improve memo command and json escaping ([666b17e](https://github.com/tkhwang/workbranch/commit/666b17e28c22e0dc9b949a8b82847dbea55345ac))


### Bug Fixes

* **paths:** correct task notification path ([28287d1](https://github.com/tkhwang/workbranch/commit/28287d1349d72eb45882458c5351f7994c08dd53))

## [1.12.0](https://github.com/tkhwang/workbranch/compare/v1.11.0...v1.12.0) (2026-06-10)


### Features

* **preflight:** improve conflict messages ([9d4fd04](https://github.com/tkhwang/workbranch/commit/9d4fd04fd5726cb495b72a9d6e07c0f97b4751eb))
* **preflight:** improve conflict messages ([7a1c5a2](https://github.com/tkhwang/workbranch/commit/7a1c5a2df0b6a5aafe6e63dcda6f55e560e38357))


### Bug Fixes

* **preflight:** use absolute paths in guidance messages ([31d2add](https://github.com/tkhwang/workbranch/commit/31d2addea2a5ba297207fae40fdfceaaa6b6a430))

## [1.11.0](https://github.com/tkhwang/workbranch/compare/v1.10.0...v1.11.0) (2026-06-10)


### Features

* **preflight:** add rebase conflict check for update/finalize ([bcb1c59](https://github.com/tkhwang/workbranch/commit/bcb1c59ed8466550ef9858fcb58829a274d20c22))
* **preflight:** add rebase conflict check for update/finalize ([a0e7750](https://github.com/tkhwang/workbranch/commit/a0e7750f0f21e6879ef74b65ec79804b39f6d456))

## [1.10.0](https://github.com/tkhwang/workbranch/compare/v1.9.1...v1.10.0) (2026-06-09)


### Features

* **preflight:** harden init and remove base repo checks ([d463ed1](https://github.com/tkhwang/workbranch/commit/d463ed16c2c209b8456563c1290526e02682230a))

## [1.9.1](https://github.com/tkhwang/workbranch/compare/v1.9.0...v1.9.1) (2026-06-08)


### Bug Fixes

* **init:** handle terminal prompt EOF during init ([edd0efe](https://github.com/tkhwang/workbranch/commit/edd0efe69ec0c8b7e4849f09a7f476c9ec5caf6c)), closes [#123](https://github.com/tkhwang/workbranch/issues/123)

## [1.9.0](https://github.com/tkhwang/workbranch/compare/v1.8.0...v1.9.0) (2026-06-07)


### Features

* **config:** add `config base` and `finalize` commands ([4e29cc1](https://github.com/tkhwang/workbranch/commit/4e29cc1c533bde5e36c91f3a3a1c615348ae7637))


### Bug Fixes

* **refresh:** add preflight error check for update tasks ([27140e0](https://github.com/tkhwang/workbranch/commit/27140e0fd1aa541a084ac42f9beda55fca3c7aa9))

## [1.8.0](https://github.com/tkhwang/workbranch/compare/v1.7.0...v1.8.0) (2026-06-07)


### Features

* **doctor:** add project health diagnosis command ([4d0b1f4](https://github.com/tkhwang/workbranch/commit/4d0b1f4422ce76ac09311a6788ff7a33d38294d6))
* implement sync and doctor command ([cddb1f9](https://github.com/tkhwang/workbranch/commit/cddb1f9d5aefb61491c9be73de4aaabc3fc525c5))
* **sync:** add new `workbranch sync` command ([f0835b1](https://github.com/tkhwang/workbranch/commit/f0835b14d9521dbd71e3ebb08389b12ce5cce193))


### Bug Fixes

* **doctor:** ignore stale dirs for filtered repos ([e07597a](https://github.com/tkhwang/workbranch/commit/e07597a906927c2596f9aa46bccc8c2382603fcc))
* **doctor:** improve task state reporting ([ea95645](https://github.com/tkhwang/workbranch/commit/ea95645716c2f157462b9c56563f2fe2d2a7e2e1))

## [1.7.0](https://github.com/tkhwang/workbranch/compare/v1.6.0...v1.7.0) (2026-06-07)


### Features

* change branch rule and implement auto-completion ([3e5419b](https://github.com/tkhwang/workbranch/commit/3e5419bdebf22e993519b11dd42c84f26860c71b))
* **completion:** add shell completion for workbranch ([d67e581](https://github.com/tkhwang/workbranch/commit/d67e581c921ea94c6520e958f373e7a8a306978b))


### Bug Fixes

* **completion:** improve workbranch command completion ([2e41da4](https://github.com/tkhwang/workbranch/commit/2e41da497ea15c05340577e50391cb6990394390))

## [1.6.0](https://github.com/tkhwang/workbranch/compare/v1.5.0...v1.6.0) (2026-06-07)


### Features

* **git:** enhance branch name handling ([757cfc5](https://github.com/tkhwang/workbranch/commit/757cfc5a75ed35246cbb1434e41550ee7433ca22))
* **git:** enhance branch name handling ([1839df5](https://github.com/tkhwang/workbranch/commit/1839df56310cd232a755d9dcfc875e2dc5936401))


### Bug Fixes

* **add:** validate task detail name against branch format ([5d3c0c0](https://github.com/tkhwang/workbranch/commit/5d3c0c0a8012c2fd9fe4bed61651c3ec769d70c9))

## [1.5.0](https://github.com/tkhwang/workbranch/compare/v1.4.0...v1.5.0) (2026-06-06)


### Features

* **display:** add colors for repo and branch names ([c72688e](https://github.com/tkhwang/workbranch/commit/c72688ecc7e647861a89803720024845c0080d6e))
* **log:** enhance log formatting ([4298bde](https://github.com/tkhwang/workbranch/commit/4298bdec89b9a579b3a2b2aaee4eef19c71cc6b0))

## [1.4.0](https://github.com/tkhwang/workbranch/compare/v1.3.0...v1.4.0) (2026-06-06)


### Features

* **platform:** add platform support and detection ([3ae6d08](https://github.com/tkhwang/workbranch/commit/3ae6d08c6b164a3eec61e97734a399ce7d4fb6ad))
* **platform:** add platform support and detection ([327efe9](https://github.com/tkhwang/workbranch/commit/327efe9a8f6417509c92be2c7dcc10f62aadfd19))


### Bug Fixes

* **tests:** update ide login test for macos ([3af2844](https://github.com/tkhwang/workbranch/commit/3af28448664215660a0d5a7b44801c53a9041841))

## [1.3.0](https://github.com/tkhwang/workbranch/compare/v1.2.0...v1.3.0) (2026-06-06)


### Features

* add a task from remote branch ref ([fc6f903](https://github.com/tkhwang/workbranch/commit/fc6f903b6ce0739c43864ff189dc2949dc69e8cd))
* **add:** support creating task branches from a source ref ([603c45f](https://github.com/tkhwang/workbranch/commit/603c45f00cdee5ebc549fd9a7354ed54da3c1ef6))
* **status:** show remote diff for base worktrees ([8d0bb49](https://github.com/tkhwang/workbranch/commit/8d0bb49ccfc4faffdab13f124678aabbe9239cd1))


### Bug Fixes

* **add:** handle empty --from value and unset upstream ([0bb5669](https://github.com/tkhwang/workbranch/commit/0bb5669e4924f721a49e74b0a4584c330baba934))

## [1.2.0](https://github.com/tkhwang/workbranch/compare/v1.1.0...v1.2.0) (2026-06-06)


### Features

* **finder:** add xdg-open support for linux ([9d472b5](https://github.com/tkhwang/workbranch/commit/9d472b595f3d69bc322657b23434cac2e27e8b97))
* **tool:** enhance editor and terminal tool launching ([50f2f1e](https://github.com/tkhwang/workbranch/commit/50f2f1e797d3cc5d3ae94210a032260c42c7e6e9))
* **tool:** enhance editor and terminal tool launching ([cc7dc99](https://github.com/tkhwang/workbranch/commit/cc7dc99f4a777bd70022f0fb68d8ea803bee1587))

## [1.1.0](https://github.com/tkhwang/workbranch/compare/v1.0.0...v1.1.0) (2026-06-05)


### Features

* **cli:** enhance output with colors and improved layout ([37fca5a](https://github.com/tkhwang/workbranch/commit/37fca5abe0a1069926be1052efc7938e3620157b))
* **cli:** enhance output with colors and improved layout ([9e2aca7](https://github.com/tkhwang/workbranch/commit/9e2aca747fa88b6e8eb4ecbd9f88caf8f0a6ba3f)), closes [#123](https://github.com/tkhwang/workbranch/issues/123)


### Bug Fixes

* **display:** set term for pty tests ([27f6a00](https://github.com/tkhwang/workbranch/commit/27f6a003371a27d7fe19eceadbbee9fbe95ce2a8))

## [1.0.0](https://github.com/tkhwang/workbranch/compare/v0.5.0...v1.0.0) (2026-06-05)


### ⚠ BREAKING CHANGES

* **add:** The `workbranch resume <task>` command has been removed. Users should now use `workbranch add <task>` to create or re-attach to existing task workspaces.

### Features

* **branch:** implement explicit task branch names with per-repo meta… ([812a4de](https://github.com/tkhwang/workbranch/commit/812a4dee9f44a540c807c78f634e6f5e9151ff0d))
* **branch:** implement explicit task branch names with per-repo metadata storage and input validation ([aba9998](https://github.com/tkhwang/workbranch/commit/aba9998adafb6e72553348ebdcc03b1a190eb1e3))
* **tool:** add tool command - editor, terminal ([2f04671](https://github.com/tkhwang/workbranch/commit/2f04671caf9093fcbec965be149b477a328be557))
* **tool:** add tool command - editor, terminal ([a877962](https://github.com/tkhwang/workbranch/commit/a87796256df998da9b5d798f3615e6806159759a))


### Bug Fixes

* **path:** validate task workspace and worktree paths ([1ffa897](https://github.com/tkhwang/workbranch/commit/1ffa8976002ce15a6100018489d4ff375de5287f))


### Code Refactoring

* **add:** streamline task branch creation ([e700f55](https://github.com/tkhwang/workbranch/commit/e700f55b6c5a0c01643fbd301dc858999e593647))

## [0.5.0](https://github.com/tkhwang/workbranch/compare/v0.4.0...v0.5.0) (2026-06-04)


### Features

* **script:** allow workbranch init to clone missing base repositories and remove unused render script ([f9f6195](https://github.com/tkhwang/workbranch/commit/f9f6195fcddc85a46fbc73dfdc527c347c22f9a8))

## [0.4.0](https://github.com/tkhwang/workbranch/compare/v0.3.0...v0.4.0) (2026-06-04)


### Features

* **commands:** add `resume` command and update `add`/`remove` ([91628fd](https://github.com/tkhwang/workbranch/commit/91628fd6426b9fde012b47dd06bff25806cacc0b))
* **commands:** add `resume` command and update `add`/`remove` ([d9b5225](https://github.com/tkhwang/workbranch/commit/d9b522597d341eaa1c660d0ac1d67ce7aca30ff3))
* **workbranch:** improve stale task directory handling ([f4945fc](https://github.com/tkhwang/workbranch/commit/f4945fc7619f21950661075dd778e74c8766f4f4))

## [0.3.0](https://github.com/tkhwang/workbranch/compare/v0.2.0...v0.3.0) (2026-06-03)


### Features

* **config:** reject changing main worktrees dir or branch prefix ([47dff7d](https://github.com/tkhwang/workbranch/commit/47dff7d8f5d43c2cbab3afe9433ca3b8b61c1310))
* **config:** update config command ([52f516f](https://github.com/tkhwang/workbranch/commit/52f516f79d443d40d755c2bc9c259cf08d5f00fd))

## [0.2.0](https://github.com/tkhwang/workbranch/compare/v0.1.0...v0.2.0) (2026-06-02)


### Features

* **add:** branch new tasks from local base HEAD ([8fe36d5](https://github.com/tkhwang/workbranch/commit/8fe36d53e257aa866973a46dc79f2c304cb16eb8))
* **add:** reuse existing task branch on add ([3821491](https://github.com/tkhwang/workbranch/commit/382149118bd3f2f08af00c351712c76115c07763))
* **build:** implement modular source and single-file distribution ([9659bcf](https://github.com/tkhwang/workbranch/commit/9659bcf28253c11dcaa1c2a28e009e8a354c6804))
* **cli:** enhance interactive init experience ([67fe642](https://github.com/tkhwang/workbranch/commit/67fe642c3e910de6cf833a02c0a805e60f4a3948))
* **cli:** implement core monotree mvp commands ([cf959a1](https://github.com/tkhwang/workbranch/commit/cf959a16ebb1c6878eb671e3737d8214ca40c360))
* **cli:** implement stacked git workflow ([67fe642](https://github.com/tkhwang/workbranch/commit/67fe642c3e910de6cf833a02c0a805e60f4a3948))
* **cli:** introduce `monotree config` command ([525b877](https://github.com/tkhwang/workbranch/commit/525b877b960c4e2455f0912a039c04d769ab6a29))
* **cli:** introduce git workflow commands ([67fe642](https://github.com/tkhwang/workbranch/commit/67fe642c3e910de6cf833a02c0a805e60f4a3948))
* **config:** add repo-level setup commands ([0f8651f](https://github.com/tkhwang/workbranch/commit/0f8651f6ce1a4e98ab5945df7816c5d64991bf4f))
* **config:** add repo-level setup commands ([115d5a8](https://github.com/tkhwang/workbranch/commit/115d5a89f2596d0019c5ae2bb1d809bb75d287e1))
* **config:** allow legacy config to be used without rewrite ([a680e1c](https://github.com/tkhwang/workbranch/commit/a680e1c78e31b76a8180e4be829137fce58b5abd))
* implement basic functionality ([70acc44](https://github.com/tkhwang/workbranch/commit/70acc44fd9fd125eacd9da84a4f7c70652c4367d))
* **installer:** require WORKBRANCH_RAW_BASE_URL for standalone installs ([8fe36d5](https://github.com/tkhwang/workbranch/commit/8fe36d53e257aa866973a46dc79f2c304cb16eb8))
* **project:** add task setup command ([a081ecc](https://github.com/tkhwang/workbranch/commit/a081ecc359be83779e5bf0d17ccd28f3be3bbb54))
* **project:** initialize monotree project structure ([cc53c4f](https://github.com/tkhwang/workbranch/commit/cc53c4f5d46ed04a65d183fc1e570394bbf4b318))
* **pull:** add preflight check for base worktree branch ([8fe36d5](https://github.com/tkhwang/workbranch/commit/8fe36d53e257aa866973a46dc79f2c304cb16eb8))
* rebranding to tasktree ([9099775](https://github.com/tkhwang/workbranch/commit/90997755d9743cc7a6e19b17841cd056bb102b44))
* **release:** automate homebrew and curl installer releases ([5c0dda9](https://github.com/tkhwang/workbranch/commit/5c0dda94219758d348f6dd49276f797ffd72ffc2))
* **release:** automate homebrew and curl installer releases ([be605d3](https://github.com/tkhwang/workbranch/commit/be605d33724a63743f3e47272bb8220361873917))
* **update:** add preflight checks for base worktree ([8fe36d5](https://github.com/tkhwang/workbranch/commit/8fe36d53e257aa866973a46dc79f2c304cb16eb8))


### Bug Fixes

* **add:** improve rollback of created worktrees and branches on failure ([a680e1c](https://github.com/tkhwang/workbranch/commit/a680e1c78e31b76a8180e4be829137fce58b5abd))
* **ci:** update homebrew bump workflow ([77a7ef2](https://github.com/tkhwang/workbranch/commit/77a7ef2c5a786bc84a5e8cc36241503e3bfb7c05))
* **config:** improve validation and error handling ([67fe642](https://github.com/tkhwang/workbranch/commit/67fe642c3e910de6cf833a02c0a805e60f4a3948))
* **init:** ensure base repo path is a git repository ([a680e1c](https://github.com/tkhwang/workbranch/commit/a680e1c78e31b76a8180e4be829137fce58b5abd))
* **init:** reject existing non-directory base targets ([79499f7](https://github.com/tkhwang/workbranch/commit/79499f7dbad36dff8260d64b3b9ff64d2092d9f4))
* **prompts:** handle EOF during required prompt ([a680e1c](https://github.com/tkhwang/workbranch/commit/a680e1c78e31b76a8180e4be829137fce58b5abd))
* **remove:** gracefully handle missing worktrees and removal failures ([a680e1c](https://github.com/tkhwang/workbranch/commit/a680e1c78e31b76a8180e4be829137fce58b5abd))
* **setup:** improve task setup error reporting and configuration ([dd67fd4](https://github.com/tkhwang/workbranch/commit/dd67fd452c697dfc9b01dd46e0550701f3d320f1))
* **status:** enhance task workspace filtering and display ([a680e1c](https://github.com/tkhwang/workbranch/commit/a680e1c78e31b76a8180e4be829137fce58b5abd))
* **update:** allow base worktrees with gitfile ([a680e1c](https://github.com/tkhwang/workbranch/commit/a680e1c78e31b76a8180e4be829137fce58b5abd))
* **validation:** improve name validation to reject dot and dot-dot ([a680e1c](https://github.com/tkhwang/workbranch/commit/a680e1c78e31b76a8180e4be829137fce58b5abd))
