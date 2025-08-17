package io.ssafy.munoo.security.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.access.hierarchicalroles.RoleHierarchy;
import org.springframework.security.access.hierarchicalroles.RoleHierarchyAuthoritiesMapper;
import org.springframework.security.access.hierarchicalroles.RoleHierarchyImpl;
import org.springframework.security.core.authority.mapping.GrantedAuthoritiesMapper;

@Configuration
public class GrantedAuthorityMapperConfiguration {

    @Bean
    public GrantedAuthoritiesMapper grantedAuthoritiesMapper() {
        RoleHierarchy hierarchy = RoleHierarchyImpl.fromHierarchy("ROLE_ADMIN > ROLE_USER");

        return new RoleHierarchyAuthoritiesMapper(hierarchy);
    }
}
