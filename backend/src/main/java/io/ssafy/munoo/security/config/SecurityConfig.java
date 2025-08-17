package io.ssafy.munoo.security.config;

import io.ssafy.munoo.security.enums.UserRole;
import io.ssafy.munoo.security.handler.CustomAccessDeniedHandler;
import io.ssafy.munoo.security.handler.CustomAuthenticationEntryPoint;
import io.ssafy.munoo.security.handler.CustomLogoutSuccessHandler;
import io.ssafy.munoo.security.handler.LoginFailureHandler;
import io.ssafy.munoo.security.handler.LoginSuccessHandler;
import io.ssafy.munoo.security.service.CustomUserDetailsService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final CustomUserDetailsService userDetailsService;
    private final LoginFailureHandler loginFailureHandler;
    private final LoginSuccessHandler loginSuccessHandler;
    private final CustomLogoutSuccessHandler logoutSuccessHandler;
    private final PasswordEncoder passwordEncoder;

    private final CustomAuthenticationEntryPoint authenticationEntryPoint;
    private final CustomAccessDeniedHandler accessDeniedHandler;

    @Value("${uploader.user}")
    private String uploaderUserName;
    @Value("${uploader.password}")
    private String uploaderPassword;

    // 인증이 필요 없는 경로들
    private static final String[] PERMIT_ALL_PATHS = {
            "/api/user/join",
            "/api/auth/verification-code",
            "/api/auth/verification-code/**",
            "/api/user/password",
            "/api/auth/oauth/**",
            "/api/user/duplicate-check",
            "/api/file/image/**",
            "/api/program",
            "/api/program/**",
            "/api/ticket/**"
    };

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .securityMatcher("/api/**")
                .csrf(AbstractHttpConfigurer::disable)
                .userDetailsService(userDetailsService)
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
                        .maximumSessions(10)
                )
                .formLogin(form -> form
                        .loginProcessingUrl("/api/auth/login")
                        .usernameParameter("email")
                        .passwordParameter("password")
                        .successHandler(loginSuccessHandler)
                        .failureHandler(loginFailureHandler)
                        .permitAll()
                )
                .logout(logout -> logout
                        .logoutUrl("/api/auth/logout")
                        .logoutSuccessHandler(logoutSuccessHandler)
                        .invalidateHttpSession(true)
                        .deleteCookies("JSESSIONID")
                )
                .exceptionHandling(e ->
                        e.accessDeniedHandler(accessDeniedHandler)
                                .authenticationEntryPoint(authenticationEntryPoint))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(PERMIT_ALL_PATHS)
                        .permitAll()
                        .anyRequest().authenticated()
                );

        return http.build();
    }

    @Bean
    @Order(0)
    public SecurityFilterChain securityFilterChainForColab(HttpSecurity http) throws Exception {
        return http
                .securityMatcher("/api/program/animated/**")
                .httpBasic(Customizer.withDefaults())
                .authorizeHttpRequests(
                        a -> a
                                .requestMatchers("/api/program/animated/**")
                                .hasRole(UserRole.UPLOADER.name()))
                .cors(AbstractHttpConfigurer::disable)
                .csrf(AbstractHttpConfigurer::disable)
                .userDetailsService(uploaderAuthService())
                .build();
    }

    private UserDetailsService uploaderAuthService() {
        UserDetails uploader = User.withUsername(uploaderUserName)
                .password(passwordEncoder.encode(uploaderPassword))
                .roles(UserRole.UPLOADER.name())
                .build();
        return new InMemoryUserDetailsManager(uploader);
    }
}
